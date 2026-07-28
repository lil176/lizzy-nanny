import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./api";
import type { Payment } from "./bookings";

export function usePayments() {
  return useQuery({ queryKey: ["payments"], queryFn: () => apiRequest<Payment[]>("/api/bookings/payments/") });
}

export function useSimulatePayment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, amount, method, paymentDetails }: { bookingId: number; amount: string; method: string; paymentDetails: string }) =>
      apiRequest<Payment>(`/api/bookings/${bookingId}/payments/simulate/`, {
        method: "POST",
        body: JSON.stringify({ amount, method, payment_details: paymentDetails }),
      }),
    onSuccess: (_, variables) => {
      client.invalidateQueries({ queryKey: ["bookings"] });
      client.invalidateQueries({ queryKey: ["booking", String(variables.bookingId)] });
      client.invalidateQueries({ queryKey: ["payments"] });
    },
  });
}

export function useAdminPaymentAction(action: "refund" | "payout") {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiRequest<Payment>(`/api/bookings/admin/payments/${id}/${action}/`, { method: "POST", body: "{}" }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["payments"] });
      client.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}
