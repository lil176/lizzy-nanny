import { i as apiRequest } from "./api-Dbp-lAMy.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bookings-esCUvrwf.js
var bookingStatusDetails = {
	pending: {
		label: "Request sent",
		description: "Waiting for the nanny to respond.",
		step: 1
	},
	accepted: {
		label: "Accepted",
		description: "The booking is confirmed and ready to begin.",
		step: 2
	},
	rejected: {
		label: "Declined",
		description: "The nanny declined this request.",
		step: 1
	},
	cancelled: {
		label: "Cancelled",
		description: "This booking was cancelled.",
		step: 1
	},
	in_progress: {
		label: "In progress",
		description: "The childcare session is underway.",
		step: 3
	},
	completed: {
		label: "Completed",
		description: "The childcare session has been completed.",
		step: 4
	}
};
function bookingActionsFor(role, status) {
	if (role === "parent") return ["pending", "accepted"].includes(status) ? ["cancel"] : [];
	if (status === "pending") return ["accept", "reject"];
	if (status === "accepted") return ["start", "cancel"];
	if (status === "in_progress") return ["complete"];
	return [];
}
function buildBookingRequest(input) {
	return {
		nanny: Number(input.nannyId),
		booking_date: input.date,
		start_time: input.startTime,
		end_time: input.endTime,
		parent_notes: input.notes.trim()
	};
}
function useBookings() {
	return useQuery({
		queryKey: ["bookings"],
		queryFn: () => apiRequest("/api/bookings/")
	});
}
function useBooking(id) {
	return useQuery({
		queryKey: ["booking", id],
		queryFn: () => apiRequest(`/api/bookings/${id}/`)
	});
}
function useCreateBooking() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (payload) => apiRequest("/api/bookings/", {
			method: "POST",
			body: JSON.stringify(payload)
		}),
		onSuccess: () => client.invalidateQueries({ queryKey: ["bookings"] })
	});
}
function useBookingAction(action) {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiRequest(`/api/bookings/${id}/${action}/`, {
			method: "POST",
			body: "{}"
		}),
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["bookings"] });
			client.invalidateQueries({ queryKey: ["payments"] });
		}
	});
}
function useCancelWithReason() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: ({ id, reason }) => apiRequest(`/api/bookings/${id}/cancel/`, {
			method: "POST",
			body: JSON.stringify({ cancellation_reason: reason })
		}),
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["bookings"] });
			client.invalidateQueries({ queryKey: ["payments"] });
		}
	});
}
//#endregion
export { useBookingAction as a, useCreateBooking as c, useBooking as i, bookingStatusDetails as n, useBookings as o, buildBookingRequest as r, useCancelWithReason as s, bookingActionsFor as t };
