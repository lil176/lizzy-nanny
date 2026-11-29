import { i as apiRequest } from "./api-Dbp-lAMy.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/qualifications-favourites-B4FTXxbj.js
function useCreateQualification() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (payload) => apiRequest("/api/profiles/me/qualifications/", {
			method: "POST",
			body: JSON.stringify(payload)
		}),
		onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] })
	});
}
function useDeleteQualification() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiRequest(`/api/profiles/me/qualifications/${id}/`, { method: "DELETE" }),
		onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] })
	});
}
function useAdminQualifications() {
	return useQuery({
		queryKey: ["admin-qualifications"],
		queryFn: () => apiRequest("/api/profiles/admin/qualifications/")
	});
}
function useReviewQualification(action) {
	const client = useQueryClient();
	return useMutation({
		mutationFn: ({ id, notes }) => apiRequest(`/api/profiles/admin/qualifications/${id}/${action}/`, {
			method: "POST",
			body: JSON.stringify(action === "reject" ? { rejection_notes: notes || "" } : {})
		}),
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["admin-qualifications"] });
			client.invalidateQueries({ queryKey: ["public-nannies"] });
			client.invalidateQueries({ queryKey: ["public-nanny"] });
		}
	});
}
function useFavourites(enabled = true) {
	return useQuery({
		queryKey: ["favourites"],
		queryFn: () => apiRequest("/api/profiles/me/favourites/"),
		enabled
	});
}
function useAddFavourite() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (nannyId) => apiRequest("/api/profiles/me/favourites/", {
			method: "POST",
			body: JSON.stringify({ nanny_id: nannyId })
		}),
		onSuccess: () => client.invalidateQueries({ queryKey: ["favourites"] })
	});
}
function useRemoveFavourite() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiRequest(`/api/profiles/me/favourites/${id}/`, { method: "DELETE" }),
		onSuccess: () => client.invalidateQueries({ queryKey: ["favourites"] })
	});
}
//#endregion
export { useFavourites as a, useDeleteQualification as i, useAdminQualifications as n, useRemoveFavourite as o, useCreateQualification as r, useReviewQualification as s, useAddFavourite as t };
