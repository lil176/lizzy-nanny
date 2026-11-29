import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { P as Heart, S as MessageCircle, a as UserRound, l as Star, n as Wallet, q as CalendarClock, t as X } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
import { i as SiteLayout, m as useParentProfile, n as AvatarFallback, r as AvatarImage, t as Avatar } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Badge } from "./badge-A8wBgrL8.mjs";
import { t as Textarea } from "./textarea-DyBB8Vr8.mjs";
import { n as statusColor, t as StatCard } from "./statusColor-DSiv5KM_.mjs";
import { a as useBookingAction, o as useBookings, t as bookingActionsFor } from "./bookings-esCUvrwf.mjs";
import { a as useFavourites } from "./qualifications-favourites-B4FTXxbj.mjs";
import { n as useCreateReview } from "./reviews-DYEf5iBn.mjs";
import { n as usePayments } from "./payments-DLbfCu6T.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as adaptNanny } from "./marketplace-BUyPpe4b.mjs";
import { c as ProfileCompleteness, t as BookingLifecycle, u as parentCompleteness } from "./ProfileCompleteness-C1B7690r.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, l as AlertDialogTrigger, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BJur6gWB.mjs";
import { t as NannyCard } from "./NannyCard-DnWD3940.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-CxouiAtC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ParentDashboard() {
	const { user } = useAuth();
	const { data: bookings = [], isLoading } = useBookings();
	const { data: profile } = useParentProfile();
	const { data: favourites = [] } = useFavourites();
	const createReview = useCreateReview();
	const [reviewingId, setReviewingId] = (0, import_react.useState)(null);
	const [reviewRating, setReviewRating] = (0, import_react.useState)(5);
	const [reviewComment, setReviewComment] = (0, import_react.useState)("");
	const { data: payments = [] } = usePayments();
	const cancel = useBookingAction("cancel");
	const active = bookings.filter((booking) => ![
		"completed",
		"rejected",
		"cancelled"
	].includes(booking.status));
	const completed = bookings.filter((booking) => booking.status === "completed");
	const cancelBooking = async (id) => {
		try {
			await cancel.mutateAsync(id);
			toast.success("Booking cancelled.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "This booking can no longer be cancelled."));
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
							"Welcome back, ",
							user?.first_name,
							" 👋"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-muted-foreground",
						children: "Your real booking requests and status updates."
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/parent-profile",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-4 w-4" }), "My profile"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/discover",
							children: "Book a nanny"
						})
					})]
				})]
			}),
			profile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileCompleteness, {
				value: parentCompleteness(profile),
				to: "/parent-profile"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: CalendarClock,
						label: "Active bookings",
						value: String(active.length),
						tone: "primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: CalendarClock,
						label: "Completed",
						value: String(completed.length),
						tone: "success"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: Heart,
						label: "Favourites",
						value: String(favourites.length),
						tone: "pink"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: Wallet,
						label: "Payments",
						value: String(payments.filter((payment) => payment.status === "succeeded").length),
						tone: "warning"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Bookings"
					}),
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-2xl border p-8 text-center text-muted-foreground",
						children: "Loading bookings..."
					}),
					!isLoading && bookings.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-2xl border border-dashed p-8 text-center text-muted-foreground",
						children: "No bookings yet. Choose a verified nanny to send your first request."
					}),
					bookings.map((booking) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid h-12 w-12 place-items-center rounded-xl bg-gradient-soft font-bold text-primary",
								children: ["#", booking.id]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-semibold",
										children: [
											booking.nanny.first_name,
											" ",
											booking.nanny.last_name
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
											" · ",
											booking.estimated_hours,
											"h"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-medium",
										children: ["$", booking.estimated_total]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingLifecycle, { booking })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								className: statusColor(booking.status),
								children: booking.status.replace("_", " ")
							}),
							booking.status === "completed" && !booking.review && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => setReviewingId(booking.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-4 w-4" }), "Review"]
							}),
							booking.review && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "secondary",
								children: [booking.review.rating, "/5 reviewed"]
							}),
							booking.payment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "secondary",
								children: ["Payment: ", booking.payment.status]
							}),
							["accepted", "completed"].includes(booking.status) && (!booking.payment || booking.payment.status === "failed") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/payment/$id",
									params: { id: String(booking.id) },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-4 w-4" }), "Pay sandbox"]
								})
							}),
							bookingActionsFor("parent", booking.status).includes("cancel") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), "Cancel"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Cancel booking request?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
								"This will cancel booking #",
								booking.id,
								" with",
								" ",
								booking.nanny.first_name,
								" ",
								booking.nanny.last_name,
								".",
								booking.payment?.status === "succeeded" && " Your payment will be refunded.",
								" ",
								"The action cannot be reversed."
							] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Keep booking" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
								className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
								onClick: () => cancelBooking(booking.id),
								children: "Cancel booking"
							})] })] })] }),
							["accepted", "in_progress"].includes(booking.status) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								variant: "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/track/$id",
									params: { id: String(booking.id) },
									children: "Track"
								})
							}),
							[
								"accepted",
								"in_progress",
								"completed"
							].includes(booking.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								variant: "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/messages",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4" }), "Message"]
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								disabled: true,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4" }), "Message unavailable"]
							}),
							reviewingId === booking.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full space-y-3 border-t pt-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: `rating-${booking.id}`,
											className: "text-sm font-medium",
											children: "Rating"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											id: `rating-${booking.id}`,
											value: reviewRating,
											onChange: (event) => setReviewRating(Number(event.target.value)),
											className: "h-9 rounded-md border bg-background px-3",
											children: [
												5,
												4,
												3,
												2,
												1
											].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value,
												children: [value, " stars"]
											}, value))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										"aria-label": `Review for ${booking.nanny.first_name}`,
										value: reviewComment,
										onChange: (event) => setReviewComment(event.target.value),
										placeholder: "Share your completed-booking experience."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											disabled: !reviewComment.trim(),
											onClick: () => createReview.mutateAsync({
												bookingId: booking.id,
												rating: reviewRating,
												comment: reviewComment.trim()
											}).then(() => {
												setReviewingId(null);
												setReviewComment("");
												toast.success("Review published.");
											}).catch((error) => toast.error(apiErrorMessage(error, "Review could not be published."))),
											children: "Publish review"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => setReviewingId(null),
											children: "Cancel"
										})]
									})
								]
							})
						]
					}, booking.id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "Favourite nannies"
				}), favourites.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
					children: favourites.map((favourite) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NannyCard, { nanny: adaptNanny(favourite.nanny) }, favourite.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-2xl border border-dashed p-8 text-center text-muted-foreground",
					children: "No favourites yet. Save a nanny from their public profile."
				})]
			})
		]
	}) });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["parent"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParentDashboard, {})
});
//#endregion
export { SplitComponent as component };
