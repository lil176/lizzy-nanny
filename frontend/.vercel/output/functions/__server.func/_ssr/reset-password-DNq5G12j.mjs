import { r as __toESM } from "../_runtime.mjs";
import { o as confirmPasswordReset, r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as AccountPanel } from "./AccountPanel-xDxaayix.mjs";
import { t as Route } from "./reset-password-Cw7R4VVn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-DNq5G12j.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ResetPassword() {
	const { uid, token } = Route.useSearch();
	const navigate = useNavigate();
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const submit = async (event) => {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		setSubmitting(true);
		try {
			const result = await confirmPasswordReset({
				uid,
				token,
				password: String(form.get("password") || ""),
				password_confirmation: String(form.get("password_confirmation") || "")
			});
			toast.success(result.detail);
			navigate({
				to: "/auth",
				search: { mode: "login" },
				replace: true
			});
		} catch (error) {
			toast.error(apiErrorMessage(error, "Unable to connect. Please try again."));
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccountPanel, {
		title: "Choose a new password",
		description: "Use at least 8 characters.",
		children: [uid && token ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "mt-5 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "password",
						children: "New password"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "password",
						name: "password",
						type: "password",
						required: true,
						minLength: 8,
						autoComplete: "new-password"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "password_confirmation",
						children: "Confirm new password"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "password_confirmation",
						name: "password_confirmation",
						type: "password",
						required: true,
						autoComplete: "new-password"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					size: "lg",
					className: "w-full",
					disabled: submitting,
					children: submitting ? "Please wait..." : "Change password"
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-5 text-sm text-destructive",
			children: "This reset link is incomplete."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-6 text-center text-sm",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/forgot-password",
				className: "font-semibold text-primary hover:underline",
				children: "Request a new link"
			})
		})]
	});
}
//#endregion
export { ResetPassword as component };
