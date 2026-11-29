import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { W as Check, k as LocateFixed, l as Star, t as X, x as Navigation } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { a as useAcceptOffer, c as useDeclineOffer, i as toCoordinate, l as useMyCareRequests, m as useSuggestedRate, o as useCancelCareRequest, s as useCreateCareRequest, t as HARARE, u as useNearbyNannies } from "./presence-CaD58Owv.mjs";
import { i as SiteLayout } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Badge } from "./badge-A8wBgrL8.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { t as Textarea } from "./textarea-DyBB8Vr8.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as LeafletMap } from "./LeafletMap-Bxo_phkE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/request-CXsODY7u.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ZONE = "Africa/Harare";
var today = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA", { timeZone: ZONE });
var timeIn = (minutes) => new Date(Date.now() + minutes * 6e4).toLocaleTimeString("en-GB", {
	timeZone: ZONE,
	hour: "2-digit",
	minute: "2-digit"
});
function RequestCare() {
	const [location, setLocation] = (0, import_react.useState)(null);
	const [locating, setLocating] = (0, import_react.useState)(false);
	const [rate, setRate] = (0, import_react.useState)("");
	const { data: nannies = [] } = useNearbyNannies(location);
	const { data: suggestion } = useSuggestedRate();
	const { data: requests = [], isLoading } = useMyCareRequests();
	const create = useCreateCareRequest();
	const pick = (latitude, longitude) => setLocation({
		latitude,
		longitude
	});
	const useMyLocation = () => {
		if (!("geolocation" in navigator)) {
			toast.error("This browser cannot share a location. Tap the map instead.");
			return;
		}
		setLocating(true);
		navigator.geolocation.getCurrentPosition(({ coords }) => {
			pick(coords.latitude, coords.longitude);
			setLocating(false);
		}, () => {
			toast.error("Your location is unavailable. Tap the map instead.");
			setLocating(false);
		}, {
			enableHighAccuracy: true,
			timeout: 15e3
		});
	};
	const markers = location ? [{
		lat: location.latitude,
		lng: location.longitude,
		label: "Care address",
		kind: "parent"
	}, ...[...nannies].sort((a, b) => a.nanny - b.nanny).map((n) => ({
		lat: n.latitude,
		lng: n.longitude,
		label: `${n.name} · ${n.distance_km} km (approximate)`,
		kind: "nanny",
		price: Number(n.hourly_rate)
	}))] : [];
	const submit = async (event) => {
		event.preventDefault();
		if (!location) {
			toast.error("Set where care is needed on the map first.");
			return;
		}
		const form = new FormData(event.currentTarget);
		const value = (name) => String(form.get(name) || "").trim();
		try {
			await create.mutateAsync({
				booking_date: value("booking_date"),
				start_time: value("start_time"),
				end_time: value("end_time"),
				area: value("area"),
				children_count: Number(value("children_count")),
				notes: value("notes"),
				offered_rate: value("offered_rate"),
				latitude: toCoordinate(location.latitude),
				longitude: toCoordinate(location.longitude)
			});
			toast.success("Request sent. Offers will appear below.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Your request could not be sent."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Request care"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Name your price. Nearby nannies accept it or counter, and you choose."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 grid gap-6 lg:grid-cols-[1fr_380px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-[460px] overflow-hidden rounded-3xl border shadow-soft",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeafletMap, {
						markers,
						center: markers[0] ? [markers[0].lat, markers[0].lng] : HARARE,
						zoom: 13,
						onPick: pick
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						role: "status",
						children: location ? `${nannies.length} online ${nannies.length === 1 ? "nanny" : "nannies"} nearby (positions are approximate)` : "Tap the map where care is needed."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: useMyLocation,
						disabled: locating,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocateFixed, { className: "h-4 w-4" }), locating ? "Finding you..." : "Use my location"]
					})]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "h-fit space-y-4 rounded-3xl border bg-card p-5 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Neighbourhood",
							name: "area",
							placeholder: "Avondale",
							maxLength: 120
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Date",
							name: "booking_date",
							type: "date",
							defaultValue: today(),
							min: today()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Start",
								name: "start_time",
								type: "time",
								defaultValue: timeIn(30)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "End",
								name: "end_time",
								type: "time",
								defaultValue: timeIn(270)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Children",
								name: "children_count",
								type: "number",
								min: 1,
								max: 12,
								defaultValue: 1
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Your price ($/hr)",
								name: "offered_rate",
								type: "number",
								min: 1,
								max: 1e3,
								step: "0.5",
								value: rate,
								onChange: (event) => setRate(event.target.value)
							})]
						}),
						suggestion?.suggested_rate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "text-sm text-primary hover:underline",
							onClick: () => setRate(suggestion.suggested_rate),
							children: [
								"Typical rate: $",
								suggestion.suggested_rate,
								"/hr. Use it"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "notes",
								children: "Care notes (optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "notes",
								name: "notes",
								maxLength: 1e3,
								placeholder: "Ages, allergies, instructions..."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							size: "lg",
							className: "w-full",
							disabled: create.isPending,
							children: create.isPending ? "Sending..." : "Send request"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Your requests"
					}),
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Loading..."
					}),
					!isLoading && requests.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-2xl border border-dashed p-8 text-center text-muted-foreground",
						children: "No requests yet."
					}),
					requests.map((request) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestCard, { request }, request.id))
				]
			})
		]
	}) });
}
function Field({ label, name, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
			htmlFor: name,
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			id: name,
			name,
			required: true,
			...props
		})]
	});
}
function RequestCard({ request }) {
	const accept = useAcceptOffer();
	const decline = useDeclineOffer();
	const cancel = useCancelCareRequest();
	const open = request.status === "open";
	const offers = request.offers.filter((offer) => offer.status === (open ? "pending" : "accepted"));
	const busy = accept.isPending || decline.isPending;
	const run = async (action, success) => {
		try {
			await action();
			toast.success(success);
		} catch (error) {
			toast.error(apiErrorMessage(error, "That is no longer possible."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-3xl border bg-card p-5 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-semibold",
							children: [
								request.area,
								" · $",
								request.offered_rate,
								"/hr"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								request.booking_date,
								" · ",
								request.start_time.slice(0, 5),
								"–",
								request.end_time.slice(0, 5),
								open && ` · open until ${new Date(request.expires_at).toLocaleTimeString([], {
									hour: "2-digit",
									minute: "2-digit"
								})}`
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: open ? "default" : "secondary",
						children: request.status
					}),
					open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						disabled: cancel.isPending,
						onClick: () => run(() => cancel.mutateAsync(request.id), "Request cancelled."),
						children: "Cancel request"
					}),
					request.booking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/track/$id",
							params: { id: String(request.booking) },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "h-4 w-4" }), " Track nanny"]
						})
					})
				]
			}),
			open && offers.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted-foreground",
				children: "Waiting for offers..."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2",
				children: offers.map((offer) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center gap-3 rounded-2xl bg-muted/50 p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/nanny/$id",
									params: { id: String(offer.nanny) },
									className: "font-semibold hover:underline",
									children: offer.nanny_name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex flex-wrap items-center gap-1 text-sm text-muted-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3.5 w-3.5" }),
										offer.average_rating,
										" (",
										offer.total_reviews,
										") · ",
										offer.experience_years,
										" yrs",
										offer.distance_km !== null && ` · about ${offer.distance_km} km away`
									]
								}),
								offer.message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm",
									children: offer.message
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-lg font-bold",
							children: [
								"$",
								offer.rate,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-normal text-muted-foreground",
									children: "/hr"
								})
							]
						}),
						open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							disabled: busy,
							onClick: () => run(() => accept.mutateAsync(offer.id), `Booked ${offer.nanny_name}.`),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Accept"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "ghost",
							disabled: busy,
							onClick: () => run(() => decline.mutateAsync(offer.id), "Offer declined."),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), " Decline"]
						})] })
					]
				}, offer.id))
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["parent"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestCare, {})
});
//#endregion
export { SplitComponent as component };
