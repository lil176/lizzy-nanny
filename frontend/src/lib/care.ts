import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./api";
import type { Booking, BookingStatus } from "./bookings";

export interface Offer {
  id: number;
  request: number;
  nanny: number;
  nanny_name: string;
  rate: string;
  message: string;
  status: "pending" | "accepted" | "declined" | "withdrawn";
  submissions: number;
  average_rating: string;
  total_reviews: number;
  experience_years: number;
  distance_km: number | null;
}

interface CareDetails {
  id: number;
  booking_date: string;
  start_time: string;
  end_time: string;
  area: string;
  children_count: number;
  notes: string;
  offered_rate: string;
  expires_at: string;
}

export interface MyCareRequest extends CareDetails {
  latitude: string;
  longitude: string;
  status: "open" | "matched" | "cancelled" | "expired";
  booking: number | null;
  offers: Offer[];
}

export interface OpenCareRequest extends CareDetails {
  parent_first_name: string;
  latitude: number;
  longitude: number;
  distance_km: number | null;
  my_offer: Pick<Offer, "id" | "rate" | "status" | "submissions"> | null;
}

export interface NearbyNanny {
  nanny: number;
  name: string;
  hourly_rate: string;
  average_rating: string;
  latitude: number;
  longitude: number;
  distance_km: number;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Tracking {
  booking: number;
  status: BookingStatus;
  nanny_name: string;
  can_track: boolean;
  reason: string;
  nanny: (Coordinates & { updated_at: string }) | null;
  destination: Coordinates | null;
}

export type NewCareRequest = Omit<CareDetails, "id" | "expires_at"> & {
  latitude: string;
  longitude: string;
};

/** The API stores six decimal places, about 10 cm. */
export const toCoordinate = (value: number) => value.toFixed(6);

export const MAX_OFFERS_PER_REQUEST = 3;
export const HARARE: [number, number] = [-17.8292, 31.0522];

export function distanceKm(a: Coordinates, b: Coordinates) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = radians(b.latitude - a.latitude);
  const dLng = radians(b.longitude - a.longitude);
  const chord =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(chord));
}

function useCareMutation<Input, Output>(request: (input: Input) => Promise<Output>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: request,
    // Refresh even after a failure: it usually means the list on screen is out of date.
    onSettled: () => {
      client.invalidateQueries({ queryKey: ["care"] });
      client.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}

const post = <T>(path: string, body: unknown = {}) =>
  apiRequest<T>(path, { method: "POST", body: JSON.stringify(body) });

export function useMyCareRequests() {
  return useQuery({
    queryKey: ["care", "mine"],
    queryFn: () => apiRequest<MyCareRequest[]>("/api/care/requests/"),
    refetchInterval: 5_000,
  });
}

export function useOpenCareRequests(enabled: boolean) {
  return useQuery({
    queryKey: ["care", "open"],
    queryFn: () => apiRequest<OpenCareRequest[]>("/api/care/requests/open/"),
    enabled,
    refetchInterval: 8_000,
  });
}

export function useNearbyNannies(location: Coordinates | null) {
  return useQuery({
    queryKey: ["care", "nearby", location?.latitude, location?.longitude],
    queryFn: () =>
      apiRequest<NearbyNanny[]>(
        `/api/care/nannies/nearby/?lat=${location!.latitude}&lng=${location!.longitude}`,
      ),
    enabled: location !== null,
    refetchInterval: 15_000,
  });
}

export function useSuggestedRate() {
  return useQuery({
    queryKey: ["care", "suggested-rate"],
    queryFn: () => apiRequest<{ suggested_rate: string | null }>("/api/care/suggested-rate/"),
  });
}

export function useTracking(bookingId: string) {
  return useQuery({
    queryKey: ["care", "tracking", bookingId],
    queryFn: () => apiRequest<Tracking>(`/api/care/bookings/${bookingId}/tracking/`),
    refetchInterval: 10_000,
  });
}

export const useCreateCareRequest = () =>
  useCareMutation((payload: NewCareRequest) => post<MyCareRequest>("/api/care/requests/", payload));

export const useCancelCareRequest = () =>
  useCareMutation((id: number) => post<MyCareRequest>(`/api/care/requests/${id}/cancel/`));

export const useAcceptOffer = () =>
  useCareMutation((id: number) => post<Booking>(`/api/care/offers/${id}/accept/`));

export const useDeclineOffer = () =>
  useCareMutation((id: number) => post<Offer>(`/api/care/offers/${id}/decline/`));

export const useSubmitOffer = () =>
  useCareMutation(({ requestId, rate }: { requestId: number; rate: string }) =>
    post<Offer>(`/api/care/requests/${requestId}/offers/`, { rate }),
  );

export const useWithdrawOffer = () =>
  useCareMutation((id: number) => post<Offer>(`/api/care/offers/${id}/withdraw/`));
