import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { A as LoaderCircle, X as Building2, h as ShieldCheck, n as Wallet, u as Smartphone } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { i as SiteLayout } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { i as useBooking } from "./bookings-esCUvrwf.mjs";
import { r as useSimulatePayment } from "./payments-DLbfCu6T.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Route } from "./payment._id-BD2twPEU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment._id-BTS-BHbH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var methods = [
	{
		id: "ecocash",
		label: "Dummy EcoCash",
		desc: "Use any test phone; ending 0000 declines",
		icon: Smartphone
	},
	{
		id: "mobile_money",
		label: "Dummy mobile money",
		desc: "Simulated OneMoney / InnBucks",
		icon: Wallet
	},
	{
		id: "card",
		label: "Dummy card",
		desc: "4242…4242 succeeds; 4000…0002 declines",
		icon: Building2
	}
];
function SandboxPayment() {
	const { id } = Route.useParams();
	const { data: booking, isLoading } = useBooking(id);
	const simulate = useSimulatePayment();
	const [method, setMethod] = (0, import_react.useState)("card");
	const [amount, setAmount] = (0, import_react.useState)("");
	const [details, setDetails] = (0, import_react.useState)("");
	if (isLoading || !booking) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, {
		hideFooter: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "p-20 text-center text-muted-foreground",
			children: "Loading sandbox checkout..."
		})
	});
	const payment = booking.payment;
	const pay = async () => {
		try {
			const result = await simulate.mutateAsync({
				bookingId: booking.id,
				amount,
				method,
				paymentDetails: details
			});
			if (result.status === "failed") toast.error(result.failure_reason);
			else toast.success("Sandbox payment succeeded.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Sandbox payment could not be processed."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, {
		hideFooter: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: "Sandbox payment"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-muted-foreground",
					children: [
						"A realistic test process for booking #",
						booking.id,
						". No money moves and no full payment details are stored."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 space-y-5 rounded-3xl border bg-card p-6 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Simulation only." }),
								" Enter dummy details. The server total is $",
								booking.estimated_total,
								" USD."
							]
						}),
						payment && payment.status !== "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { payment }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "mb-2 block",
								children: "Payment method"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: methods.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setMethod(item.id);
										setDetails("");
									},
									className: `flex w-full items-center gap-3 rounded-2xl border p-4 text-left ${method === item.id ? "border-primary bg-primary/5" : ""}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: item.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: item.desc
									})] })]
								}, item.id))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "dummy-amount",
									children: "Confirm dummy amount"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "dummy-amount",
									value: amount,
									onChange: (event) => setAmount(event.target.value),
									placeholder: booking.estimated_total,
									inputMode: "decimal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "dummy-details",
									children: method === "card" ? "Dummy card number" : "Dummy mobile number"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "dummy-details",
									value: details,
									onChange: (event) => setDetails(event.target.value),
									placeholder: method === "card" ? "4242 4242 4242 4242" : "+263 77 123 4567"
								})]
							}),
							payment?.status === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "rounded-xl bg-destructive/10 p-3 text-sm text-destructive",
								children: [payment.failure_reason, " Try different dummy details."]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "lg",
								className: "w-full",
								disabled: simulate.isPending,
								onClick: pay,
								children: simulate.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }), " Processing sandbox..."] }) : `Simulate payment`
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center justify-center gap-1 text-xs text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3.5 w-3.5" }), " Only method label and last four digits are retained."]
						})
					]
				})
			]
		})
	});
}
function Receipt({ payment }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 rounded-2xl bg-success/10 p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-lg font-semibold",
			children: "Sandbox receipt"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 gap-3 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "Status"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "capitalize",
					children: payment.status
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "Reference"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: payment.provider_reference }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "Method"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
					payment.payment_label,
					" ···· ",
					payment.last_four
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "Amount"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["$", payment.amount] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "Platform commission"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["$", payment.commission_amount] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "Nanny net"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["$", payment.nanny_net_amount] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "Payout"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "capitalize",
					children: payment.payout_status.replace("_", " ")
				})
			]
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["parent"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SandboxPayment, {})
});
//#endregion
export { SplitComponent as component };
