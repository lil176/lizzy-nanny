import { h as createFileRoute, m as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-DygH_lkC.js
var $$splitComponentImporter = () => import("./auth-D8AppE0l.mjs");
var Route = createFileRoute("/auth")({
	validateSearch: (s) => ({ mode: s.mode === "register" ? "register" : "login" }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
