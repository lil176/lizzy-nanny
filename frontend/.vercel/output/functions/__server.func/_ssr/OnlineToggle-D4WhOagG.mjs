import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { y as Radio } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
import { f as usePresence } from "./presence-CaD58Owv.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { t as Switch } from "./switch-B2yTMuK6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/OnlineToggle-D4WhOagG.js
var import_jsx_runtime = require_jsx_runtime();
function OnlineToggle() {
	const { user } = useAuth();
	const { online, position, problem, goOnline, goOffline } = usePresence();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: `h-5 w-5 shrink-0 ${online ? "text-success" : "text-muted-foreground"}` }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "online",
						className: "font-semibold",
						children: online ? "You are online" : "You are offline"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: online ? position ? "Parents see your approximate area. A booked parent sees your exact position from one hour before the job." : "Finding your location..." : "Go online to appear on the map. Keep the app open while travelling to a job."
					}),
					online && !user?.is_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: "Parents cannot see you until your verification is approved."
					}),
					problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: problem
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
				id: "online",
				checked: online,
				onCheckedChange: (next) => next ? goOnline() : void goOffline()
			})
		]
	});
}
//#endregion
export { OnlineToggle as t };
