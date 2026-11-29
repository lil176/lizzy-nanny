import { i as apiRequest } from "./api-Dbp-lAMy.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/safety-CYurDBIV.js
var post = (path, body = {}) => apiRequest(path, {
	method: "POST",
	body: JSON.stringify(body)
});
function useSafetyMutation(request) {
	const client = useQueryClient();
	return useMutation({
		mutationFn: request,
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["safety"] });
			client.invalidateQueries({ queryKey: ["bookings"] });
			client.invalidateQueries({ queryKey: ["booking"] });
			client.invalidateQueries({ queryKey: ["payments"] });
		}
	});
}
function useArrivalPin(bookingId, enabled) {
	return useQuery({
		queryKey: [
			"safety",
			"pin",
			bookingId
		],
		queryFn: () => apiRequest(`/api/safety/bookings/${bookingId}/pin/`),
		enabled
	});
}
var useStartWithPin = () => useSafetyMutation(({ id, pin }) => post(`/api/bookings/${id}/start/`, { pin }));
var useConfirmCheckout = () => useSafetyMutation((id) => post(`/api/safety/bookings/${id}/checkout/`));
var useRaiseSOS = () => useSafetyMutation(({ id, ...body }) => post(`/api/safety/bookings/${id}/sos/`, body));
var useFileReport = () => useSafetyMutation(({ id, ...body }) => post(`/api/safety/bookings/${id}/report/`, body));
function useMyReports() {
	return useQuery({
		queryKey: ["safety", "reports"],
		queryFn: () => apiRequest("/api/safety/reports/")
	});
}
function useBlockedPeople() {
	return useQuery({
		queryKey: ["safety", "blocks"],
		queryFn: () => apiRequest("/api/safety/blocks/")
	});
}
var useUnblock = () => useSafetyMutation(async (id) => {
	await apiRequest(`/api/safety/blocks/${id}/`, { method: "DELETE" });
});
function useAdminAlerts() {
	return useQuery({
		queryKey: ["safety", "admin-alerts"],
		queryFn: () => apiRequest("/api/safety/admin/alerts/"),
		refetchInterval: 1e4
	});
}
function useAdminReports() {
	return useQuery({
		queryKey: ["safety", "admin-reports"],
		queryFn: () => apiRequest("/api/safety/admin/reports/"),
		refetchInterval: 3e4
	});
}
var useResolveAlert = () => useSafetyMutation(({ id, notes }) => post(`/api/safety/admin/alerts/${id}/resolve/`, { notes }));
var useReportAction = () => useSafetyMutation(({ id, action, notes }) => post(`/api/safety/admin/reports/${id}/${action}/`, { notes }));
//#endregion
export { useConfirmCheckout as a, useRaiseSOS as c, useStartWithPin as d, useUnblock as f, useBlockedPeople as i, useReportAction as l, useAdminReports as n, useFileReport as o, useArrivalPin as r, useMyReports as s, useAdminAlerts as t, useResolveAlert as u };
