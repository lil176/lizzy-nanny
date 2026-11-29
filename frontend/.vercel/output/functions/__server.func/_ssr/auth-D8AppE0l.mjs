import { r as __toESM } from "../_runtime.mjs";
import { t as ApiError } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { $ as Baby, E as Mail, F as HeartHandshake, O as Lock, b as Phone, i as User } from "../_libs/lucide-react.mjs";
import { n as Button, r as Logo, t as BackButton } from "./Logo-DgLi9ALN.mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Route } from "./auth-DygH_lkC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-D8AppE0l.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AuthPage() {
	const { mode } = Route.useSearch();
	const navigate = useNavigate();
	const auth = useAuth();
	const [role, setRole] = (0, import_react.useState)("parent");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const isRegister = mode === "register";
	const submit = async (e) => {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const email = String(form.get("email") || "").trim();
		const password = String(form.get("password") || "");
		setSubmitting(true);
		try {
			const user = isRegister ? await auth.register({
				email,
				password,
				password_confirmation: String(form.get("password_confirmation") || ""),
				first_name: String(form.get("first_name") || "").trim(),
				last_name: String(form.get("last_name") || "").trim(),
				phone_number: String(form.get("phone_number") || "").trim(),
				role
			}) : await auth.login({
				email,
				password
			});
			toast.success(isRegister ? "Account created. Welcome to Nanny Go!" : "Welcome back!");
			navigate({ to: user.is_staff ? "/admin" : user.role === "nanny" ? "/nanny-dashboard" : "/dashboard" });
		} catch (error) {
			toast.error(error instanceof ApiError ? error.message : "Unable to connect. Please try again.");
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid min-h-screen lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hidden flex-col justify-between bg-gradient-brand p-10 text-primary-foreground lg:flex",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { className: "text-primary-foreground [&_span]:text-primary-foreground" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-4xl font-extrabold leading-tight",
						children: "Childcare you can trust, on demand."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-sm opacity-90",
						children: "Join thousands of parents and verified nannies building safer childcare together."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm opacity-70",
					children: [
						"© ",
						(/* @__PURE__ */ new Date()).getFullYear(),
						" Nanny Go"
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-center justify-center p-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackButton, { className: "-ml-3 mb-4" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-6 lg:hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-bold",
						children: isRegister ? "Create your account" : "Welcome back"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: isRegister ? "Sign up in seconds to get started." : "Log in to your Nanny Go account."
					}),
					isRegister && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 grid grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleCard, {
							active: role === "parent",
							onClick: () => setRole("parent"),
							icon: Baby,
							label: "I'm a parent"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleCard, {
							active: role === "nanny",
							onClick: () => setRole("nanny"),
							icon: HeartHandshake,
							label: "I'm a nanny"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submit,
						className: "mt-5 space-y-4",
						children: [
							isRegister && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									icon: User,
									id: "first_name",
									label: "First name",
									placeholder: "Jane"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									icon: User,
									id: "last_name",
									label: "Last name",
									placeholder: "Doe"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								icon: Phone,
								id: "phone_number",
								label: "Phone",
								placeholder: "+263 77 123 4567",
								type: "tel"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								icon: Mail,
								id: "email",
								label: "Email",
								placeholder: "you@example.com",
								type: "email"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								icon: Lock,
								id: "password",
								label: "Password",
								placeholder: "••••••••",
								type: "password"
							}),
							isRegister && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								icon: Lock,
								id: "password_confirmation",
								label: "Confirm password",
								placeholder: "••••••••",
								type: "password"
							}),
							!isRegister && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/forgot-password",
									className: "text-sm text-primary hover:underline",
									children: "Forgot password?"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								size: "lg",
								className: "w-full",
								disabled: submitting,
								children: submitting ? "Please wait..." : isRegister ? "Create account" : "Log in"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-6 text-center text-sm text-muted-foreground",
						children: [isRegister ? "Already have an account? " : "New to Nanny Go? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							search: { mode: isRegister ? "login" : "register" },
							className: "font-semibold text-primary hover:underline",
							children: isRegister ? "Log in" : "Sign up"
						})]
					})
				]
			})
		})]
	});
}
function RoleCard({ active, onClick, icon: Icon, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: `flex flex-col items-center gap-2 rounded-2xl border p-4 transition-all ${active ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:bg-muted"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: `h-6 w-6 ${active ? "text-primary" : "text-muted-foreground"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm font-medium",
			children: label
		})]
	});
}
function Field({ icon: Icon, id, label, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
			htmlFor: id,
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				id,
				name: id,
				className: "pl-9",
				required: true,
				...props
			})]
		})]
	});
}
//#endregion
export { AuthPage as component };
