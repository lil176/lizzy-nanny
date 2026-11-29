import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Q as BadgeCheck, l as Star, m as ShieldQuestionMark, z as Clock } from "../_libs/lucide-react.mjs";
import { a as cn } from "./Logo-DgLi9ALN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Badges-D2m3Y5Zu.js
var import_jsx_runtime = require_jsx_runtime();
function StarRating({ rating, count, size = "sm", className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("inline-flex items-center gap-1", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: cn("fill-warning text-warning", size === "sm" ? "h-4 w-4" : "h-5 w-5") }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("font-semibold", size === "md" && "text-lg"),
				children: rating.toFixed(1)
			}),
			count !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-sm text-muted-foreground",
				children: [
					"(",
					count,
					")"
				]
			})
		]
	});
}
function VerificationBadge({ status }) {
	if (status === "verified") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-xs font-semibold text-success",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, { className: "h-3.5 w-3.5" }), " Verified"]
	});
	if (status === "pending") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-xs font-semibold text-warning-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5" }), " Pending"]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldQuestionMark, { className: "h-3.5 w-3.5" }), " Unverified"]
	});
}
var dot = {
	available: "bg-success",
	busy: "bg-warning",
	offline: "bg-muted-foreground"
};
var label = {
	available: "Available now",
	busy: "Busy",
	offline: "Offline"
};
function AvailabilityDot({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("h-2 w-2 rounded-full", dot[status]) }), label[status]]
	});
}
//#endregion
export { StarRating as n, VerificationBadge as r, AvailabilityDot as t };
