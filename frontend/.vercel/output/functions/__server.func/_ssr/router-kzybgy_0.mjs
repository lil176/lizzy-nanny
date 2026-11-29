import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link, c as HeadContent, f as createRouter, g as createRootRouteWithContext, h as createFileRoute, m as lazyRouteComponent, p as Outlet, s as Scripts, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as AuthProvider } from "./auth-DKLIx__y.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { n as PresenceProvider } from "./presence-CaD58Owv.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { t as Route$14 } from "./auth-DygH_lkC.mjs";
import { t as Route$15 } from "./book._id-BdlgghRw.mjs";
import { t as Route$16 } from "./nanny._id-ARLw15ZM.mjs";
import { t as Route$17 } from "./payment._id-BD2twPEU.mjs";
import { t as Route$18 } from "./reset-password-Cw7R4VVn.mjs";
import { t as Route$19 } from "./track._id-CPI4z0D6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-kzybgy_0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-C30U6rTL.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$13 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Nanny Go — On-Demand Verified Nannies & Childcare" },
			{
				name: "description",
				content: "Nanny Go connects parents with verified, trusted nannies on demand. Search, book, track and pay for childcare in minutes."
			},
			{
				name: "author",
				content: "Nanny Go"
			},
			{
				property: "og:title",
				content: "Nanny Go — On-Demand Verified Nannies"
			},
			{
				property: "og:description",
				content: "Book trusted, verified childcare on demand. Search nannies nearby, track arrival and pay securely."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap"
			},
			{
				rel: "icon",
				href: "/favicon.ico?v=2",
				sizes: "32x32"
			},
			{
				rel: "icon",
				href: "/favicon.svg?v=2",
				type: "image/svg+xml"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$13.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {
			position: "top-center",
			richColors: true
		})] })
	});
}
var $$splitComponentImporter$11 = () => import("./routes-Bi9B_cxQ.mjs");
var Route$12 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./admin-BOQ75kdg.mjs");
var Route$11 = createFileRoute("/admin")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./dashboard-CxouiAtC.mjs");
var Route$10 = createFileRoute("/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./discover-DYoTyhPz.mjs");
var Route$9 = createFileRoute("/discover")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./forgot-password-MKgww6NN.mjs");
var Route$8 = createFileRoute("/forgot-password")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./jobs-7xN6mZbW.mjs");
var Route$7 = createFileRoute("/jobs")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./messages-jENkEgVx.mjs");
var Route$6 = createFileRoute("/messages")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./nanny-dashboard-C3YIRAHn.mjs");
var Route$5 = createFileRoute("/nanny-dashboard")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./nanny-profile-C68fRa_S.mjs");
var Route$4 = createFileRoute("/nanny-profile")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./parent-profile-EsUnPUTr.mjs");
var Route$3 = createFileRoute("/parent-profile")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./request-CXsODY7u.mjs");
var Route$2 = createFileRoute("/request")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./safety-Da11UMGp.mjs");
var Route$1 = createFileRoute("/safety")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var BASE_URL = "";
var Route = createFileRoute("/sitemap.xml")({ server: { handlers: { GET: async () => {
	const xml = [
		`<?xml version="1.0" encoding="UTF-8"?>`,
		`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
		...[
			{
				path: "/",
				changefreq: "weekly",
				priority: "1.0"
			},
			{
				path: "/discover",
				changefreq: "daily",
				priority: "0.9"
			},
			{
				path: "/auth",
				changefreq: "monthly",
				priority: "0.5"
			}
		].map((e) => [
			`  <url>`,
			`    <loc>${BASE_URL}${e.path}</loc>`,
			e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
			e.priority ? `    <priority>${e.priority}</priority>` : null,
			`  </url>`
		].filter(Boolean).join("\n")),
		`</urlset>`
	].join("\n");
	return new Response(xml, { headers: {
		"Content-Type": "application/xml",
		"Cache-Control": "public, max-age=3600"
	} });
} } } });
var rootRouteChildren = {
	IndexRoute: Route$12.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$13
	}),
	AdminRoute: Route$11.update({
		id: "/admin",
		path: "/admin",
		getParentRoute: () => Route$13
	}),
	AuthRoute: Route$14.update({
		id: "/auth",
		path: "/auth",
		getParentRoute: () => Route$13
	}),
	DashboardRoute: Route$10.update({
		id: "/dashboard",
		path: "/dashboard",
		getParentRoute: () => Route$13
	}),
	DiscoverRoute: Route$9.update({
		id: "/discover",
		path: "/discover",
		getParentRoute: () => Route$13
	}),
	ForgotPasswordRoute: Route$8.update({
		id: "/forgot-password",
		path: "/forgot-password",
		getParentRoute: () => Route$13
	}),
	JobsRoute: Route$7.update({
		id: "/jobs",
		path: "/jobs",
		getParentRoute: () => Route$13
	}),
	MessagesRoute: Route$6.update({
		id: "/messages",
		path: "/messages",
		getParentRoute: () => Route$13
	}),
	NannyDashboardRoute: Route$5.update({
		id: "/nanny-dashboard",
		path: "/nanny-dashboard",
		getParentRoute: () => Route$13
	}),
	NannyProfileRoute: Route$4.update({
		id: "/nanny-profile",
		path: "/nanny-profile",
		getParentRoute: () => Route$13
	}),
	ParentProfileRoute: Route$3.update({
		id: "/parent-profile",
		path: "/parent-profile",
		getParentRoute: () => Route$13
	}),
	RequestRoute: Route$2.update({
		id: "/request",
		path: "/request",
		getParentRoute: () => Route$13
	}),
	ResetPasswordRoute: Route$18.update({
		id: "/reset-password",
		path: "/reset-password",
		getParentRoute: () => Route$13
	}),
	SafetyRoute: Route$1.update({
		id: "/safety",
		path: "/safety",
		getParentRoute: () => Route$13
	}),
	SitemapDotxmlRoute: Route.update({
		id: "/sitemap.xml",
		path: "/sitemap.xml",
		getParentRoute: () => Route$13
	}),
	BookIdRoute: Route$15.update({
		id: "/book/$id",
		path: "/book/$id",
		getParentRoute: () => Route$13
	}),
	NannyIdRoute: Route$16.update({
		id: "/nanny/$id",
		path: "/nanny/$id",
		getParentRoute: () => Route$13
	}),
	PaymentIdRoute: Route$17.update({
		id: "/payment/$id",
		path: "/payment/$id",
		getParentRoute: () => Route$13
	}),
	TrackIdRoute: Route$19.update({
		id: "/track/$id",
		path: "/track/$id",
		getParentRoute: () => Route$13
	})
};
var routeTree = Route$13._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	return createRouter({
		routeTree,
		context: { queryClient: new QueryClient() },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
