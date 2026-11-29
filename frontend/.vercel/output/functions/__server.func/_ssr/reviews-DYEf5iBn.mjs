import { i as apiRequest } from "./api-Dbp-lAMy.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reviews-DYEf5iBn.js
function usePublicReviews(nannyId) {
	return useQuery({
		queryKey: ["reviews", nannyId],
		queryFn: () => apiRequest(`/api/bookings/reviews/?nanny=${nannyId}`)
	});
}
function useCreateReview() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: ({ bookingId, rating, comment }) => apiRequest(`/api/bookings/${bookingId}/review/`, {
			method: "POST",
			body: JSON.stringify({
				rating,
				comment
			})
		}),
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["bookings"] });
			client.invalidateQueries({ queryKey: ["reviews"] });
			client.invalidateQueries({ queryKey: ["public-nannies"] });
			client.invalidateQueries({ queryKey: ["public-nanny"] });
		}
	});
}
function useAdminReviews() {
	return useQuery({
		queryKey: ["admin-reviews"],
		queryFn: () => apiRequest("/api/bookings/admin/reviews/")
	});
}
function useModerateReview(action) {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiRequest(`/api/bookings/admin/reviews/${id}/${action}/`, {
			method: "POST",
			body: "{}"
		}),
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["admin-reviews"] });
			client.invalidateQueries({ queryKey: ["reviews"] });
			client.invalidateQueries({ queryKey: ["public-nannies"] });
		}
	});
}
//#endregion
export { usePublicReviews as i, useCreateReview as n, useModerateReview as r, useAdminReviews as t };
