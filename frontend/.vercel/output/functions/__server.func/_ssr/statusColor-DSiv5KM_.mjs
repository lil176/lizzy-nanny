import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { a as cn } from "./Logo-DgLi9ALN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/statusColor-DSiv5KM_.js
var import_jsx_runtime = require_jsx_runtime();
var tones = {
	primary: "bg-primary/10 text-primary",
	pink: "bg-secondary text-secondary-foreground",
	success: "bg-success/12 text-success",
	warning: "bg-warning/15 text-warning-foreground"
};
function StatCard({ icon: Icon, label, value, tone = "primary" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border bg-card p-5 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("mb-3 grid h-10 w-10 place-items-center rounded-xl", tones[tone]),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xl font-bold",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: label
			})
		]
	});
}
function statusColor(status) {
	switch (status) {
		case "accepted":
		case "paid":
		case "completed":
		case "in_progress": return "bg-success/12 text-success hover:bg-success/12";
		case "pending": return "bg-warning/15 text-warning-foreground hover:bg-warning/15";
		case "cancelled":
		case "failed": return "bg-destructive/12 text-destructive hover:bg-destructive/12";
		default: return "bg-muted text-muted-foreground";
	}
}
//#endregion
export { statusColor as n, StatCard as t };
