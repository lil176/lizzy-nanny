import { i as apiRequest } from "./api-Dbp-lAMy.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payments-DLbfCu6T.js
function usePayments() {
	return useQuery({
		queryKey: ["payments"],
		queryFn: () => apiRequest("/api/bookings/payments/")
	});
}
function useSimulatePayment() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: ({ bookingId, amount, method, paymentDetails }) => apiRequest(`/api/bookings/${bookingId}/payments/simulate/`, {
			method: "POST",
			body: JSON.stringify({
				amount,
				method,
				payment_details: paymentDetails
			})
		}),
		onSuccess: (_, variables) => {
			client.invalidateQueries({ queryKey: ["bookings"] });
			client.invalidateQueries({ queryKey: ["booking", String(variables.bookingId)] });
			client.invalidateQueries({ queryKey: ["payments"] });
		}
	});
}
function useAdminPaymentAction(action) {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiRequest(`/api/bookings/admin/payments/${id}/${action}/`, {
			method: "POST",
			body: "{}"
		}),
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["payments"] });
			client.invalidateQueries({ queryKey: ["bookings"] });
		}
	});
}
//#endregion
export { usePayments as n, useSimulatePayment as r, useAdminPaymentAction as t };
