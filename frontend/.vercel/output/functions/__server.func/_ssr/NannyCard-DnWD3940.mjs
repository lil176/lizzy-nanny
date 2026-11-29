import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { T as MapPin, Z as Briefcase, a as UserRound } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { t as Badge } from "./badge-A8wBgrL8.mjs";
import { n as StarRating, r as VerificationBadge, t as AvailabilityDot } from "./Badges-D2m3Y5Zu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/NannyCard-DnWD3940.js
var import_jsx_runtime = require_jsx_runtime();
function NannyCard({ nanny }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [
				nanny.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: nanny.photo,
					alt: `${nanny.name}, nanny`,
					loading: "lazy",
					className: "h-52 w-full object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid h-52 place-items-center bg-gradient-soft",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-16 w-16 text-primary/45" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute left-3 top-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationBadge, { status: nanny.verification })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute right-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-sm font-bold shadow-soft",
					children: [
						"$",
						nanny.hourlyRate,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-normal text-muted-foreground",
							children: "/hr"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col gap-3 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "truncate font-semibold",
							children: nanny.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-1 truncate text-sm text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5 shrink-0" }),
								" ",
								nanny.serviceArea || "Service area not listed"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarRating, {
						rating: nanny.rating,
						count: nanny.reviewCount
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					children: nanny.skills.slice(0, 3).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "secondary",
						className: "font-medium",
						children: s
					}, s))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-sm text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "h-3.5 w-3.5" }),
								" ",
								nanny.experienceYears,
								" yrs exp"
							]
						}),
						nanny.ageRange && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [nanny.ageRange, " yrs"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvailabilityDot, { status: nanny.availability })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-auto grid grid-cols-2 gap-2 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/nanny/$id",
							params: { id: nanny.id },
							children: "View profile"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/book/$id",
							params: { id: nanny.id },
							children: "Book now"
						})
					})]
				})
			]
		})]
	});
}
//#endregion
export { NannyCard as t };
