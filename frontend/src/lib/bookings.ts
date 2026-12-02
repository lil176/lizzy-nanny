import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./api";

export type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled" | "in_progress" | "completed";

export interface Booking {
  id: number;
  parent: { id: number; first_name: string; last_name: string };
  nanny: { id: number; first_name: string; last_name: string; average_rating: string };
  booking_date: string;
  start_time: string;
  end_time: string;
  status: BookingStatus;
  hourly_rate: string;
  estimated_hours: string;
  estimated_total: string;
  parent_notes: string;
  nanny_response_notes: string;
  accepted_at: string | null;
  rejected_at: string | null;
  cancelled_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  cancelled_by_role: "parent" | "nanny" | "admin" | null;
  cancellation_reason: string;
  checkout_confirmed_at: string | null;
  created_at: string;
  updated_at: string;
  review: { id: number; rating: number; comment: string; status: "published" | "hidden" } | null;
  payment: Payment | null;
}

export interface Payment {
  id: number;
  booking: number;
  booking_status: BookingStatus;
  parent_name: string;
  nanny_name: string;
  amount: string;
  currency: string;
  method: "card" | "ecocash" | "mobile_money";
  status: "succeeded" | "failed" | "refunded";
  provider_reference: string;
  payment_label: string;
  last_four: string;
  failure_reason: string;
  commission_rate: string;
  commission_amount: string;
  nanny_net_amount: string;
  payout_status: "pending" | "paid" | "not_applicable";
  paid_at: string | null;
}

export type BookingAction = "accept" | "reject" | "cancel" | "start" | "complete";

export const bookingStatusDetails: Record<BookingStatus, { label: string; description: string; step: number }> = {
  pending: { label: "Request sent", description: "Waiting for the nanny to respond.", step: 1 },
  accepted: { label: "Accepted", description: "The booking is confirmed and ready to begin.", step: 2 },
  rejected: { label: "Declined", description: "The nanny declined this request.", step: 1 },
  cancelled: { label: "Cancelled", description: "This booking was cancelled.", step: 1 },
  in_progress: { label: "In progress", description: "The childcare session is underway.", step: 3 },
  completed: { label: "Completed", description: "The childcare session has been completed.", step: 4 },
};

export function bookingActionsFor(role: "parent" | "nanny", status: BookingStatus): BookingAction[] {
  if (role === "parent") return ["pending", "accepted"].includes(status) ? ["cancel"] : [];
  if (status === "pending") return ["accept", "reject"];
  if (status === "accepted") return ["start", "cancel"];
  if (status === "in_progress") return ["complete"];
  return [];
}

export function buildBookingRequest(input: {
  nannyId: string | number;
  date: string;
  startTime: string;
  endTime: string;
  notes: string;
}) {
  return {
    nanny: Number(input.nannyId),
    booking_date: input.date,
    start_time: input.startTime,
    end_time: input.endTime,
    parent_notes: input.notes.trim(),
  };
}

export function useBookings() {
  return useQuery({ queryKey: ["bookings"], queryFn: () => apiRequest<Booking[]>("/api/bookings/") });
}

export function useBooking(id: string) {
  return useQuery({ queryKey: ["booking", id], queryFn: () => apiRequest<Booking>(`/api/bookings/${id}/`) });
}

export function useCreateBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: { nanny: number; booking_date: string; start_time: string; end_time: string; parent_notes: string }) =>
      apiRequest<Booking>("/api/bookings/", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

export function useBookingAction(action: BookingAction) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiRequest<Booking>(`/api/bookings/${id}/${action}/`, { method: "POST", body: "{}" }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["bookings"] });
      client.invalidateQueries({ queryKey: ["payments"] });
    },
  });
}

export function useCancelWithReason() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      apiRequest<Booking>(`/api/bookings/${id}/cancel/`, {
        method: "POST",
        body: JSON.stringify({ cancellation_reason: reason }),
      }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["bookings"] });
      client.invalidateQueries({ queryKey: ["payments"] });
    },
  });
}
