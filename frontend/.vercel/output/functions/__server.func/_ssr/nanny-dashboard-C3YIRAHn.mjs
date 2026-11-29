import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { W as Check, Z as Briefcase, l as Star, n as Wallet, s as TrendingUp, t as X } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
import { i as SiteLayout, n as AvatarFallback, p as useMyProfile, r as AvatarImage, t as Avatar } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Badge } from "./badge-A8wBgrL8.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { d as useStartWithPin } from "./safety-CYurDBIV.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { t as Textarea } from "./textarea-DyBB8Vr8.mjs";
import { n as statusColor, t as StatCard } from "./statusColor-DSiv5KM_.mjs";
import { a as useBookingAction, o as useBookings, s as useCancelWithReason, t as bookingActionsFor } from "./bookings-esCUvrwf.mjs";
import { n as usePayments } from "./payments-DLbfCu6T.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as DialogHeader, c as ProfileCompleteness, i as DialogDescription, l as nannyCompleteness, n as Dialog, o as DialogTitle, r as DialogContent, s as DialogTrigger, t as BookingLifecycle } from "./ProfileCompleteness-C1B7690r.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, l as AlertDialogTrigger, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BJur6gWB.mjs";
import { t as OnlineToggle } from "./OnlineToggle-D4WhOagG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/nanny-dashboard-C3YIRAHn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NannyCancelDialog({ bookingId }) {
	const cancel = useCancelWithReason();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [reason, setReason] = (0, import_react.useState)("");
	const submit = async () => {
		try {
			await cancel.mutateAsync({
				id: bookingId,
				reason: reason.trim()
			});
			toast.success("Booking cancelled.");
			setOpen(false);
		} catch (error) {
			toast.error(apiErrorMessage(error, "This booking can no longer be cancelled."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "outline",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), "Cancel"]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
				"Cancel booking #",
				bookingId,
				"?"
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "The parent will see your reason, and any payment is refunded. This cannot be undone." })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: `cancel-reason-${bookingId}`,
					children: "Reason"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: `cancel-reason-${bookingId}`,
					value: reason,
					maxLength: 500,
					onChange: (event) => setReason(event.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Keep booking" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "destructive",
				disabled: !reason.trim() || cancel.isPending,
				onClick: submit,
				children: "Cancel booking"
			})] })
		] })]
	});
}
function StartBookingDialog({ bookingId }) {
	const start = useStartWithPin();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [pin, setPin] = (0, import_react.useState)("");
	const submit = async (event) => {
		event.preventDefault();
		try {
			await start.mutateAsync({
				id: bookingId,
				pin
			});
			toast.success("Booking started.");
			setOpen(false);
		} catch (error) {
			toast.error(apiErrorMessage(error, "This booking cannot be started now."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-4 w-4" }), " Start"]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Start booking #", bookingId] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "When you arrive, ask the parent for the 4-digit PIN." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				"aria-label": "Arrival PIN",
				className: "text-center text-2xl tracking-widest",
				inputMode: "numeric",
				pattern: "[0-9]{4}",
				maxLength: 4,
				required: true,
				autoComplete: "one-time-code",
				value: pin,
				onChange: (event) => setPin(event.target.value.replace(/\D/g, ""))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				className: "w-full",
				disabled: pin.length !== 4 || start.isPending,
				children: start.isPending ? "Checking..." : "Start booking"
			})]
		})] })]
	});
}
function NannyDashboard() {
	const { user } = useAuth();
	const { data: bookings = [], isLoading } = useBookings();
	const { data: profile } = useMyProfile();
	const accept = useBookingAction("accept");
	const reject = useBookingAction("reject");
	const complete = useBookingAction("complete");
	const pending = bookings.filter((booking) => booking.status === "pending");
	const completed = bookings.filter((booking) => booking.status === "completed");
	const { data: payments = [] } = usePayments();
	const earnings = payments.filter((payment) => payment.status === "succeeded").reduce((total, payment) => total + Number(payment.nanny_net_amount), 0);
	const act = async (action, id, message) => {
		try {
			await action.mutateAsync(id);
			toast.success(message);
		} catch (error) {
			toast.error(apiErrorMessage(error, "That booking action is not currently allowed."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex flex-wrap items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
						className: "h-14 w-14 border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							src: profile?.profile_photo || void 0,
							alt: ""
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AvatarFallback, { children: [user?.first_name.slice(0, 1), user?.last_name.slice(0, 1)] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "text-3xl font-bold tracking-tight",
						children: [
							"Hi ",
							user?.first_name,
							" 👋"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-muted-foreground",
						children: "Manage real booking requests and lifecycle actions."
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/nanny-profile",
						children: "Profile & verification"
					})
				})]
			}),
			profile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileCompleteness, {
				value: nannyCompleteness(profile),
				to: "/nanny-profile"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OnlineToggle, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					className: "w-full",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/jobs",
						children: "Find care requests near you"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: Briefcase,
						label: "Pending requests",
						value: String(pending.length),
						tone: "primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: Check,
						label: "Completed",
						value: String(completed.length),
						tone: "success"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: Wallet,
						label: "Sandbox earnings",
						value: `$${earnings.toFixed(2)}`,
						tone: "warning"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: Star,
						label: "Reviews",
						value: `${profile?.average_rating || "0.00"} (${profile?.total_reviews || 0})`,
						tone: "pink"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Booking requests"
					}),
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-2xl border p-8 text-center text-muted-foreground",
						children: "Loading requests..."
					}),
					!isLoading && bookings.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-2xl border border-dashed p-8 text-center text-muted-foreground",
						children: "No booking requests yet."
					}),
					bookings.map((booking) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-semibold",
										children: [
											booking.parent.first_name,
											" ",
											booking.parent.last_name
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-muted-foreground",
										children: [
											booking.booking_date,
											" · ",
											booking.start_time.slice(0, 5),
											"–",
											booking.end_time.slice(0, 5),
											" · $",
											booking.estimated_total
										]
									}),
									booking.parent_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted-foreground",
												children: "Care notes:"
											}),
											" ",
											booking.parent_notes
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingLifecycle, { booking })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								className: statusColor(booking.status),
								children: booking.status.replace("_", " ")
							}),
							bookingActionsFor("nanny", booking.status).includes("accept") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => act(accept, booking.id, "Booking accepted."),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Accept"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => act(reject, booking.id, "Booking declined."),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), " Decline"]
							})] }),
							bookingActionsFor("nanny", booking.status).includes("start") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StartBookingDialog, { bookingId: booking.id }),
							["accepted", "in_progress"].includes(booking.status) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								variant: "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/track/$id",
									params: { id: String(booking.id) },
									children: "Route"
								})
							}),
							bookingActionsFor("nanny", booking.status).includes("cancel") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NannyCancelDialog, { bookingId: booking.id }),
							bookingActionsFor("nanny", booking.status).includes("complete") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => act(complete, booking.id, "Booking completed."),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Complete"]
							})
						]
					}, booking.id))
				]
			})
		]
	}) });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["nanny"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NannyDashboard, {})
});
//#endregion
export { SplitComponent as component };
