import { h as createFileRoute, m as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-Cw7R4VVn.js
var $$splitComponentImporter = () => import("./reset-password-DNq5G12j.mjs");
var Route = createFileRoute("/reset-password")({
	validateSearch: (search) => ({
		uid: String(search.uid ?? ""),
		token: String(search.token ?? "")
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
