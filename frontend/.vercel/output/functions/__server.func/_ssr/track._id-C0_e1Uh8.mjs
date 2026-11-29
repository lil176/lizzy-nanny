import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { S as MessageCircle, x as Navigation, z as Clock } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
import { h as useTracking, r as distanceKm, t as HARARE } from "./presence-CaD58Owv.mjs";
import { i as SiteLayout } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as LeafletMap } from "./LeafletMap-Bxo_phkE.mjs";
import { t as OnlineToggle } from "./OnlineToggle-D4WhOagG.mjs";
import { t as Route } from "./track._id-CPI4z0D6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/track._id-C0_e1Uh8.js
var import_jsx_runtime = require_jsx_runtime();
var SPEED_KMH = 25;
function TrackPage() {
	const { id } = Route.useParams();
	const { user } = useAuth();
	const { data, error, isLoading } = useTracking(id);
	const isNanny = user?.role === "nanny";
	if (isLoading || !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, {
		hideFooter: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "p-20 text-center text-muted-foreground",
			children: error ? apiErrorMessage(error, "Tracking could not be loaded.") : "Loading tracking..."
		})
	});
	const { nanny, destination } = data;
	const markers = [...destination ? [{
		lat: destination.latitude,
		lng: destination.longitude,
		label: "Care address",
		kind: "parent"
	}] : [], ...nanny ? [{
		lat: nanny.latitude,
		lng: nanny.longitude,
		label: data.nanny_name,
		kind: "nanny"
	}] : []];
	const distance = nanny && destination ? distanceKm(nanny, destination) : null;
	const arrived = distance !== null && distance < .1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, {
		hideFooter: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl px-4 py-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: isNanny ? "Your route to the job" : "Track your nanny"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-muted-foreground",
					children: [
						"Booking #",
						data.booking,
						" · ",
						data.nanny_name
					]
				}),
				isNanny && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OnlineToggle, {})
				}),
				!data.can_track ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 rounded-2xl border border-dashed p-10 text-center text-muted-foreground",
					children: data.reason
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 grid gap-5 lg:grid-cols-[1fr_320px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-[420px] overflow-hidden rounded-3xl border shadow-soft",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeafletMap, {
							markers,
							center: markers[0] ? [markers[0].lat, markers[0].lng] : HARARE,
							zoom: 14,
							routeLine: nanny && destination ? [[nanny.latitude, nanny.longitude], [destination.latitude, destination.longitude]] : void 0
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl border bg-card p-5 shadow-soft",
							role: "status",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: !nanny ? "Waiting for the nanny to share their location" : arrived ? "At the care address" : "Location is live"
								}),
								nanny && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: ["Updated ", new Date(nanny.updated_at).toLocaleTimeString()]
								}),
								distance !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
										icon: Navigation,
										label: "Straight line",
										value: `${distance.toFixed(1)} km`
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
										icon: Clock,
										label: "Rough ETA",
										value: arrived ? "Arrived" : `${Math.max(1, Math.round(distance / SPEED_KMH * 60))} min`
									})]
								}),
								!destination && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-sm text-muted-foreground",
									children: "No care address is saved for this booking."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							className: "w-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/messages",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4" }), " Chat"]
							})
						})]
					})]
				})
			]
		})
	});
}
function Stat({ icon: Icon, label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-muted/50 p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "mb-1 h-4 w-4 text-primary" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold",
				children: value
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["parent", "nanny"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackPage, {})
});
//#endregion
export { SplitComponent as component };
