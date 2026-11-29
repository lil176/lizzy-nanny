import { r as __toESM } from "../_runtime.mjs";
import { i as apiRequest, r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/presence-CaD58Owv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** The API stores six decimal places, about 10 cm. */
var toCoordinate = (value) => value.toFixed(6);
var HARARE = [-17.8292, 31.0522];
function distanceKm(a, b) {
	const radians = (degrees) => degrees * Math.PI / 180;
	const dLat = radians(b.latitude - a.latitude);
	const dLng = radians(b.longitude - a.longitude);
	const chord = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) * Math.sin(dLng / 2) ** 2;
	return 6371 * 2 * Math.asin(Math.sqrt(chord));
}
function useCareMutation(request) {
	const client = useQueryClient();
	return useMutation({
		mutationFn: request,
		onSettled: () => {
			client.invalidateQueries({ queryKey: ["care"] });
			client.invalidateQueries({ queryKey: ["bookings"] });
		}
	});
}
var post = (path, body = {}) => apiRequest(path, {
	method: "POST",
	body: JSON.stringify(body)
});
function useMyCareRequests() {
	return useQuery({
		queryKey: ["care", "mine"],
		queryFn: () => apiRequest("/api/care/requests/"),
		refetchInterval: 5e3
	});
}
function useOpenCareRequests(enabled) {
	return useQuery({
		queryKey: ["care", "open"],
		queryFn: () => apiRequest("/api/care/requests/open/"),
		enabled,
		refetchInterval: 8e3
	});
}
function useNearbyNannies(location) {
	return useQuery({
		queryKey: [
			"care",
			"nearby",
			location?.latitude,
			location?.longitude
		],
		queryFn: () => apiRequest(`/api/care/nannies/nearby/?lat=${location.latitude}&lng=${location.longitude}`),
		enabled: location !== null,
		refetchInterval: 15e3
	});
}
function useSuggestedRate() {
	return useQuery({
		queryKey: ["care", "suggested-rate"],
		queryFn: () => apiRequest("/api/care/suggested-rate/")
	});
}
function useTracking(bookingId) {
	return useQuery({
		queryKey: [
			"care",
			"tracking",
			bookingId
		],
		queryFn: () => apiRequest(`/api/care/bookings/${bookingId}/tracking/`),
		refetchInterval: 1e4
	});
}
var useCreateCareRequest = () => useCareMutation((payload) => post("/api/care/requests/", payload));
var useCancelCareRequest = () => useCareMutation((id) => post(`/api/care/requests/${id}/cancel/`));
var useAcceptOffer = () => useCareMutation((id) => post(`/api/care/offers/${id}/accept/`));
var useDeclineOffer = () => useCareMutation((id) => post(`/api/care/offers/${id}/decline/`));
var useSubmitOffer = () => useCareMutation(({ requestId, rate }) => post(`/api/care/requests/${requestId}/offers/`, { rate }));
var useWithdrawOffer = () => useCareMutation((id) => post(`/api/care/offers/${id}/withdraw/`));
var ONLINE_KEY = "nanny-go-online";
var SEND_EVERY_MS = 2e4;
var PresenceContext = (0, import_react.createContext)(null);
function send(online, position) {
	return apiRequest("/api/care/presence/", {
		method: "PUT",
		body: JSON.stringify({
			is_online: online,
			latitude: position ? toCoordinate(position.latitude) : null,
			longitude: position ? toCoordinate(position.longitude) : null
		})
	});
}
/** Shares a nanny's location while they are online, on whichever page of the app they are. */
function PresenceProvider({ children }) {
	const { user } = useAuth();
	const isNanny = user?.role === "nanny";
	const [wanted, setWanted] = (0, import_react.useState)(false);
	const [position, setPosition] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)("");
	const latest = (0, import_react.useRef)(null);
	const queue = (0, import_react.useRef)(Promise.resolve());
	const wantedRef = (0, import_react.useRef)(false);
	const online = isNanny && wanted;
	(0, import_react.useEffect)(() => {
		if (isNanny && window.sessionStorage.getItem(ONLINE_KEY)) {
			wantedRef.current = true;
			setWanted(true);
		}
	}, [isNanny]);
	const publish = (0, import_react.useCallback)(() => {
		queue.current = queue.current.then(async () => {
			if (!wantedRef.current || !latest.current) return;
			try {
				await send(true, latest.current);
				setProblem("");
			} catch (error) {
				setProblem(apiErrorMessage(error, "Your location could not be sent. Retrying."));
			}
		});
	}, []);
	const stop = (0, import_react.useCallback)((message = "") => {
		wantedRef.current = false;
		window.sessionStorage.removeItem(ONLINE_KEY);
		latest.current = null;
		setWanted(false);
		setPosition(null);
		setProblem(message);
	}, []);
	const goOffline = (0, import_react.useCallback)(async () => {
		if (!wantedRef.current) return;
		stop();
		queue.current = queue.current.then(() => send(false, null).catch(() => setProblem("Could not reach the server. Your position expires within five minutes.")));
		await queue.current;
	}, [stop]);
	const goOnline = (0, import_react.useCallback)(() => {
		if (!("geolocation" in navigator)) {
			setProblem("This browser cannot share a location.");
			return;
		}
		wantedRef.current = true;
		window.sessionStorage.setItem(ONLINE_KEY, "1");
		setProblem("");
		setWanted(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!online) return;
		let first = true;
		const watch = navigator.geolocation.watchPosition(({ coords }) => {
			latest.current = {
				latitude: coords.latitude,
				longitude: coords.longitude
			};
			setPosition(latest.current);
			if (first) {
				first = false;
				publish();
			}
		}, (error) => {
			if (error.code === error.PERMISSION_DENIED) stop("Location permission was refused. Allow it in your browser to go online.");
			else setProblem("Waiting for a location signal...");
		}, {
			enableHighAccuracy: true,
			maximumAge: 1e4
		});
		const timer = window.setInterval(publish, SEND_EVERY_MS);
		return () => {
			navigator.geolocation.clearWatch(watch);
			window.clearInterval(timer);
		};
	}, [
		online,
		publish,
		stop
	]);
	(0, import_react.useEffect)(() => {
		if (!user && wantedRef.current) stop();
	}, [user, stop]);
	const value = (0, import_react.useMemo)(() => ({
		online,
		position,
		problem,
		goOnline,
		goOffline
	}), [
		online,
		position,
		problem,
		goOnline,
		goOffline
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceContext.Provider, {
		value,
		children
	});
}
function usePresence() {
	const value = (0, import_react.useContext)(PresenceContext);
	if (!value) throw new Error("usePresence must be used within PresenceProvider.");
	return value;
}
//#endregion
export { useAcceptOffer as a, useDeclineOffer as c, useOpenCareRequests as d, usePresence as f, useWithdrawOffer as g, useTracking as h, toCoordinate as i, useMyCareRequests as l, useSuggestedRate as m, PresenceProvider as n, useCancelCareRequest as o, useSubmitOffer as p, distanceKm as r, useCreateCareRequest as s, HARARE as t, useNearbyNannies as u };
