import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
import { d as useOpenCareRequests, f as usePresence, g as useWithdrawOffer, p as useSubmitOffer, t as HARARE } from "./presence-CaD58Owv.mjs";
import { i as SiteLayout } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Badge } from "./badge-A8wBgrL8.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as LeafletMap } from "./LeafletMap-Bxo_phkE.mjs";
import { t as OnlineToggle } from "./OnlineToggle-D4WhOagG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/jobs-7xN6mZbW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Jobs() {
	const { user } = useAuth();
	const { position } = usePresence();
	const verified = Boolean(user?.is_verified);
	const { data: requests = [], isLoading, isError } = useOpenCareRequests(verified);
	const markers = [...position ? [{
		lat: position.latitude,
		lng: position.longitude,
		label: "You",
		kind: "nanny"
	}] : [], ...[...requests].sort((a, b) => a.id - b.id).map((r) => ({
		lat: r.latitude,
		lng: r.longitude,
		label: `${r.area} (approximate)`,
		kind: "parent",
		price: Number(r.offered_rate)
	}))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl space-y-5 px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Care requests"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Accept the parent's price or send your own."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OnlineToggle, {}),
			!verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-dashed p-8 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Complete verification to see care requests."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/nanny-profile",
						children: "Go to verification"
					})
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-[360px] overflow-hidden rounded-3xl border shadow-soft",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeafletMap, {
						markers,
						center: position ? [position.latitude, position.longitude] : HARARE,
						zoom: 13
					})
				}),
				isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Loading requests..."
				}),
				isError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-destructive",
					children: "Requests could not be loaded."
				}),
				!isLoading && !isError && requests.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rounded-2xl border border-dashed p-8 text-center text-muted-foreground",
					children: [
						"No open requests ",
						position ? "within 25 km" : "right now",
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: requests.map((request) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobCard, { request }, request.id))
				})
			] })
		]
	}) });
}
function JobCard({ request }) {
	const submit = useSubmitOffer();
	const withdraw = useWithdrawOffer();
	const [counter, setCounter] = (0, import_react.useState)("");
	const mine = request.my_offer;
	const left = 3 - (mine?.submissions ?? 0);
	const run = async (action, success) => {
		try {
			await action();
			toast.success(success);
			setCounter("");
		} catch (error) {
			toast.error(apiErrorMessage(error, "That offer could not be updated."));
		}
	};
	const offer = (rate) => run(() => submit.mutateAsync({
		requestId: request.id,
		rate
	}), "Offer sent.");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "space-y-3 rounded-3xl border bg-card p-5 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-semibold",
							children: [
								request.parent_first_name,
								" · ",
								request.area,
								request.distance_km !== null && ` · about ${request.distance_km} km`
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								request.booking_date,
								" · ",
								request.start_time.slice(0, 5),
								"–",
								request.end_time.slice(0, 5),
								" ",
								"· ",
								request.children_count,
								" ",
								request.children_count === 1 ? "child" : "children"
							]
						}),
						request.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm",
							children: request.notes
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-2xl font-bold",
					children: [
						"$",
						request.offered_rate,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-normal text-muted-foreground",
							children: "/hr"
						})
					]
				})]
			}),
			mine && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: "secondary",
					children: [
						"Your offer: $",
						mine.rate,
						" · ",
						mine.status
					]
				}), mine.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					disabled: withdraw.isPending,
					onClick: () => run(() => withdraw.mutateAsync(mine.id), "Offer withdrawn."),
					children: "Withdraw"
				})]
			}),
			left > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-wrap items-center gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					offer(counter);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						disabled: submit.isPending,
						onClick: () => offer(request.offered_rate),
						children: [
							"Accept $",
							request.offered_rate,
							"/hr"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						"aria-label": "Your counter price per hour",
						className: "w-36",
						type: "number",
						min: 1,
						max: 1e3,
						step: "0.5",
						required: true,
						placeholder: "Your price",
						value: counter,
						onChange: (event) => setCounter(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "outline",
						disabled: submit.isPending,
						children: "Counter"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground",
						children: [
							left,
							" ",
							left === 1 ? "offer" : "offers",
							" left"
						]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "You have used all your offers for this request."
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["nanny"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Jobs, {})
});
//#endregion
export { SplitComponent as component };
