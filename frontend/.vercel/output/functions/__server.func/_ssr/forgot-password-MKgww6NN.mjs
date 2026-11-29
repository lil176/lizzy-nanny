import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage, u as requestPasswordReset } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as AccountPanel } from "./AccountPanel-xDxaayix.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/forgot-password-MKgww6NN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ForgotPassword() {
	const [sent, setSent] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const submit = async (event) => {
		event.preventDefault();
		const email = String(new FormData(event.currentTarget).get("email") || "").trim();
		setSubmitting(true);
		try {
			setSent((await requestPasswordReset(email)).detail);
		} catch (error) {
			toast.error(apiErrorMessage(error, "Unable to connect. Please try again."));
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccountPanel, {
		title: "Reset your password",
		description: "We will email you a link that works for one hour.",
		children: [sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "status",
			className: "mt-5 rounded-xl bg-success/10 p-4 text-sm",
			children: sent
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "mt-5 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "email",
					children: "Email"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "email",
					name: "email",
					type: "email",
					required: true,
					placeholder: "you@example.com"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				size: "lg",
				className: "w-full",
				disabled: submitting,
				children: submitting ? "Please wait..." : "Send reset link"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-6 text-center text-sm",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/auth",
				search: { mode: "login" },
				className: "font-semibold text-primary hover:underline",
				children: "Back to log in"
			})
		})]
	});
}
//#endregion
export { ForgotPassword as component };
