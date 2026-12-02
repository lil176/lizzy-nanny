import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./api";
import type { Booking } from "./bookings";

export const EMERGENCY_NUMBER = import.meta.env.VITE_EMERGENCY_NUMBER || "999";

export type ReportCategory = "safety" | "conduct" | "no_show" | "payment" | "other";

export interface Report {
  id: number;
  booking: number;
  reported_name: string;
  category: ReportCategory;
  details: string;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
}

export interface AdminReport extends Report {
  reporter_name: string;
  reporter_role: string;
  admin_notes: string;
}

export interface SOSContacts {
  id: number;
  other_name: string;
  other_phone: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
}

export interface AdminAlert {
  id: number;
  booking: number;
  raised_by_name: string;
  raised_by_role: string;
  raised_by_phone: string;
  parent_phone: string;
  nanny_phone: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  latitude: string | null;
  longitude: string | null;
  note: string;
  created_at: string;
  resolved_at: string | null;
  resolution_notes: string;
}

export interface BlockedPerson {
  id: number;
  blocked_name: string;
  created_at: string;
}

const post = <T>(path: string, body: unknown = {}) =>
  apiRequest<T>(path, { method: "POST", body: JSON.stringify(body) });

function useSafetyMutation<Input, Output>(request: (input: Input) => Promise<Output>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: request,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["safety"] });
      client.invalidateQueries({ queryKey: ["bookings"] });
      client.invalidateQueries({ queryKey: ["booking"] });
      client.invalidateQueries({ queryKey: ["payments"] });
    },
  });
}

export function useArrivalPin(bookingId: number, enabled: boolean) {
  return useQuery({
    queryKey: ["safety", "pin", bookingId],
    queryFn: () => apiRequest<{ pin: string }>(`/api/safety/bookings/${bookingId}/pin/`),
    enabled,
  });
}

export const useStartWithPin = () =>
  useSafetyMutation(({ id, pin }: { id: number; pin: string }) =>
    post<Booking>(`/api/bookings/${id}/start/`, { pin }),
  );

export const useConfirmCheckout = () =>
  useSafetyMutation((id: number) => post(`/api/safety/bookings/${id}/checkout/`));

export const useRaiseSOS = () =>
  useSafetyMutation(
    ({ id, ...body }: { id: number; latitude?: string; longitude?: string; note?: string }) =>
      post<SOSContacts>(`/api/safety/bookings/${id}/sos/`, body),
  );

export const useFileReport = () =>
  useSafetyMutation(
    ({ id, ...body }: { id: number; category: ReportCategory; details: string; block: boolean }) =>
      post<Report>(`/api/safety/bookings/${id}/report/`, body),
  );

export function useMyReports() {
  return useQuery({
    queryKey: ["safety", "reports"],
    queryFn: () => apiRequest<Report[]>("/api/safety/reports/"),
  });
}

export function useBlockedPeople() {
  return useQuery({
    queryKey: ["safety", "blocks"],
    queryFn: () => apiRequest<BlockedPerson[]>("/api/safety/blocks/"),
  });
}

export const useUnblock = () =>
  useSafetyMutation(async (id: number) => {
    // A successful delete has no body, so there is nothing to parse.
    await apiRequest(`/api/safety/blocks/${id}/`, { method: "DELETE" });
  });

export function useAdminAlerts() {
  return useQuery({
    queryKey: ["safety", "admin-alerts"],
    queryFn: () => apiRequest<AdminAlert[]>("/api/safety/admin/alerts/"),
    refetchInterval: 10_000,
  });
}

export function useAdminReports() {
  return useQuery({
    queryKey: ["safety", "admin-reports"],
    queryFn: () => apiRequest<AdminReport[]>("/api/safety/admin/reports/"),
    refetchInterval: 30_000,
  });
}

export const useResolveAlert = () =>
  useSafetyMutation(({ id, notes }: { id: number; notes: string }) =>
    post(`/api/safety/admin/alerts/${id}/resolve/`, { notes }),
  );

export const useReportAction = () =>
  useSafetyMutation(
    ({ id, action, notes }: { id: number; action: "resolve" | "dismiss"; notes: string }) =>
      post(`/api/safety/admin/reports/${id}/${action}/`, { notes }),
  );
