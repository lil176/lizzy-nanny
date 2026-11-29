import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { h as ShieldCheck } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ProtectedPage-BYpOUpYw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function roleHome(user) {
	return user.is_staff ? "/admin" : user.role === "nanny" ? "/nanny-dashboard" : "/dashboard";
}
function ProtectedPage({ children, roles, staffOnly = false }) {
	const { user, loading } = useAuth();
	const navigate = useNavigate();
	const allowed = Boolean(user && (!roles || roles.includes(user.role)) && (!staffOnly || user.is_staff));
	(0, import_react.useEffect)(() => {
		if (!loading && !user) navigate({
			to: "/auth",
			search: { mode: "login" },
			replace: true
		});
		if (!loading && user && !allowed) navigate({
			to: roleHome(user),
			replace: true
		});
	}, [
		allowed,
		loading,
		navigate,
		user
	]);
	if (!allowed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid min-h-[70vh] place-items-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mx-auto mb-3 h-8 w-8 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: loading ? "Restoring your secure session..." : "Redirecting to the right dashboard..." })]
		})
	});
	return children;
}
//#endregion
export { ProtectedPage as t };
