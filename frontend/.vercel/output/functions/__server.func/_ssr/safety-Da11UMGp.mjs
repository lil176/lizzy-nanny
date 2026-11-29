import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { i as SiteLayout } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Badge } from "./badge-A8wBgrL8.mjs";
import { f as useUnblock, i as useBlockedPeople, s as useMyReports } from "./safety-CYurDBIV.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/safety-Da11UMGp.js
var import_jsx_runtime = require_jsx_runtime();
function Safety() {
	const reports = useMyReports();
	const blocked = useBlockedPeople();
	const unblock = useUnblock();
	const remove = async (id) => {
		try {
			await unblock.mutateAsync(id);
			toast.success("Unblocked.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "This person could not be unblocked."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-8 px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Safety"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "To report someone or raise an SOS, use the buttons on the booking."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Your reports"
					}),
					reports.isError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-destructive",
						children: "Reports could not be loaded."
					}),
					reports.data?.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "No reports."
					}),
					reports.data?.map((report) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border bg-card p-4 shadow-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex-1 font-semibold",
								children: [
									"Booking #",
									report.booking,
									" · ",
									report.reported_name
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: report.status })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: report.details
						})]
					}, report.id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Blocked people"
					}),
					blocked.isError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-destructive",
						children: "The list could not be loaded."
					}),
					blocked.data?.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "You have not blocked anyone."
					}),
					blocked.data?.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 rounded-2xl border p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "flex-1 font-semibold",
							children: person.blocked_name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							disabled: unblock.isPending,
							onClick: () => remove(person.id),
							children: "Unblock"
						})]
					}, person.id))
				]
			})
		]
	}) });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["parent", "nanny"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Safety, {})
});
//#endregion
export { SplitComponent as component };
