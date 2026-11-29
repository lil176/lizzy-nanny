import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime, _ as DialogTrigger$1, d as DialogClose, f as DialogContent$1, g as DialogTitle$1, h as DialogPortal$1, m as DialogOverlay$1, p as DialogDescription$1, u as Dialog$1 } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { B as CircleCheck, I as Flag, N as KeyRound, W as Check, b as Phone, f as Siren, t as X } from "../_libs/lucide-react.mjs";
import { a as cn, n as Button } from "./Logo-DgLi9ALN.mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
import { i as toCoordinate } from "./presence-CaD58Owv.mjs";
import { a as useConfirmCheckout, c as useRaiseSOS, o as useFileReport, r as useArrivalPin } from "./safety-CYurDBIV.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { t as Textarea } from "./textarea-DyBB8Vr8.mjs";
import { n as bookingStatusDetails } from "./bookings-esCUvrwf.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ProfileCompleteness-C1B7690r.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Dialog = Dialog$1;
var DialogTrigger = DialogTrigger$1;
var DialogPortal = DialogPortal$1;
var DialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, {
	ref,
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props
}));
DialogOverlay.displayName = DialogOverlay$1.displayName;
var DialogContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	})]
})] }));
DialogContent.displayName = DialogContent$1.displayName;
var DialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-1.5 text-center sm:text-left", className),
	...props
});
DialogHeader.displayName = "DialogHeader";
var DialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
DialogFooter.displayName = "DialogFooter";
var DialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold leading-none tracking-tight", className),
	...props
}));
DialogTitle.displayName = DialogTitle$1.displayName;
var DialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
DialogDescription.displayName = DialogDescription$1.displayName;
/** Arrival PIN, check-out, SOS and reporting for one booking. */
function BookingSafety({ booking }) {
	const { user } = useAuth();
	const isParent = user?.role === "parent";
	const pin = useArrivalPin(booking.id, isParent && booking.status === "accepted");
	const checkout = useConfirmCheckout();
	const active = booking.status === "accepted" || booking.status === "in_progress";
	const justFinished = booking.status === "completed" && booking.completed_at !== null && Date.now() - new Date(booking.completed_at).getTime() < 1440 * 60 * 1e3;
	if (user?.role !== "parent" && user?.role !== "nanny") return null;
	if (["pending", "rejected"].includes(booking.status)) return null;
	const confirm = async () => {
		try {
			await checkout.mutateAsync(booking.id);
			toast.success("Check-out confirmed.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Check-out could not be confirmed."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [pin.data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "flex flex-wrap items-center gap-2 rounded-xl bg-muted/50 p-3 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-4 w-4 text-primary" }),
				"Arrival PIN: ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "text-lg tracking-widest",
					children: pin.data.pin
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "Share it only when the nanny is with you."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [
				isParent && booking.status === "completed" && !booking.checkout_confirmed_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					disabled: checkout.isPending,
					onClick: confirm,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Confirm check-out"]
				}),
				booking.checkout_confirmed_at && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Check-out confirmed"
				}),
				(active || justFinished) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SOSDialog, { bookingId: booking.id }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportDialog, { bookingId: booking.id }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/safety",
					className: "text-xs text-muted-foreground hover:underline",
					children: "Reports and blocked people"
				})
			]
		})]
	});
}
function currentPosition() {
	return new Promise((resolve) => {
		if (!("geolocation" in navigator)) return resolve(null);
		navigator.geolocation.getCurrentPosition(({ coords }) => resolve({
			latitude: toCoordinate(coords.latitude),
			longitude: toCoordinate(coords.longitude)
		}), () => resolve(null), {
			enableHighAccuracy: true,
			timeout: 5e3,
			maximumAge: 3e4
		});
	});
}
function SOSDialog({ bookingId }) {
	const raise = useRaiseSOS();
	const [sending, setSending] = (0, import_react.useState)(false);
	const send = async () => {
		setSending(true);
		try {
			await raise.mutateAsync({
				id: bookingId,
				...await currentPosition()
			});
		} catch (error) {
			toast.error(apiErrorMessage(error, `The alert was not sent. Call 999 now.`));
		} finally {
			setSending(false);
		}
	};
	const contacts = raise.data;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			variant: "destructive",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Siren, { className: "h-4 w-4" }), " SOS"]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Emergency help" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "If anyone is in danger, call first. The app cannot call emergency services for you." })] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CallButton, {
			label: `Call 999`,
			number: "999",
			urgent: true
		}),
		contacts ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			role: "status",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold",
					children: "Our team has been alerted."
				}),
				contacts.emergency_contact_phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CallButton, {
					label: `Call emergency contact ${contacts.emergency_contact_name}`,
					number: contacts.emergency_contact_phone
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No emergency contact is saved."
				}),
				contacts.other_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CallButton, {
					label: `Call ${contacts.other_name}`,
					number: contacts.other_phone
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			disabled: sending,
			onClick: send,
			children: sending ? "Sending alert..." : "Alert our team and show contacts"
		})
	] })] });
}
function CallButton({ label, number, urgent }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		variant: urgent ? "destructive" : "outline",
		className: "w-full",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
			href: `tel:${number.replace(/\s/g, "")}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4" }),
				" ",
				label
			]
		})
	});
}
var categories = [
	{
		value: "safety",
		label: "Safety concern"
	},
	{
		value: "conduct",
		label: "Behaviour"
	},
	{
		value: "no_show",
		label: "Did not show up"
	},
	{
		value: "payment",
		label: "Payment"
	},
	{
		value: "other",
		label: "Other"
	}
];
function ReportDialog({ bookingId }) {
	const report = useFileReport();
	const [open, setOpen] = (0, import_react.useState)(false);
	const submit = async (event) => {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		try {
			await report.mutateAsync({
				id: bookingId,
				category: String(form.get("category")),
				details: String(form.get("details") || "").trim(),
				block: form.get("block") === "on"
			});
			toast.success("Report sent to our team.");
			setOpen(false);
		} catch (error) {
			toast.error(apiErrorMessage(error, "The report could not be sent."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "ghost",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "h-4 w-4" }), " Report"]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Report booking #", bookingId] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
			"Only our team sees this. For immediate danger, use SOS or call ",
			"999",
			"."
		] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: `category-${bookingId}`,
						children: "What is it about?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						id: `category-${bookingId}`,
						name: "category",
						className: "h-10 w-full rounded-md border bg-background px-3 text-sm",
						children: categories.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: item.value,
							children: item.label
						}, item.value))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: `details-${bookingId}`,
						children: "What happened?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: `details-${bookingId}`,
						name: "details",
						required: true,
						maxLength: 2e3
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-start gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						name: "block",
						className: "mt-1"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Block this person. This stops new bookings and messages. Cancel any accepted booking separately." })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					className: "w-full",
					disabled: report.isPending,
					children: report.isPending ? "Sending..." : "Send report"
				})
			]
		})] })]
	});
}
var steps = [
	"Requested",
	"Accepted",
	"In care",
	"Completed"
];
function BookingLifecycle({ booking }) {
	const detail = bookingStatusDetails[booking.status];
	const terminal = ["rejected", "cancelled"].includes(booking.status);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 space-y-2 border-t pt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1",
				"aria-label": `Booking progress: ${detail.label}`,
				children: steps.map((label, index) => {
					const reached = !terminal && index < detail.step;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-1 items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] ${reached ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
							children: reached ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3 w-3" }) : index + 1
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden text-xs text-muted-foreground sm:inline",
							children: label
						})]
					}, label);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
						className: "text-foreground",
						children: [detail.label, "."]
					}),
					" ",
					detail.description
				]
			}),
			booking.cancellation_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
						className: "text-foreground",
						children: [
							"Reason from the ",
							booking.cancelled_by_role,
							":"
						]
					}),
					" ",
					booking.cancellation_reason
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingSafety, { booking })
		]
	});
}
function summarize(checks) {
	const missing = checks.filter(([, done]) => !done).map(([label]) => label);
	const completed = checks.length - missing.length;
	return {
		completed,
		total: checks.length,
		percent: Math.round(completed / checks.length * 100),
		missing
	};
}
function parentCompleteness(profile) {
	return summarize([
		["profile photo", Boolean(profile.profile_photo)],
		["home address", Boolean(profile.address.trim())],
		["emergency contact", Boolean(profile.emergency_contact_name.trim())],
		["emergency phone", Boolean(profile.emergency_contact_phone.trim())]
	]);
}
function nannyCompleteness(profile) {
	return summarize([
		["profile photo", Boolean(profile.profile_photo)],
		["bio", Boolean(profile.bio.trim())],
		["date of birth", Boolean(profile.date_of_birth)],
		["service area", Boolean(profile.service_area.trim())],
		["experience", profile.experience_years > 0],
		["hourly rate", Number(profile.hourly_rate) > 0],
		["skills", profile.skills.length > 0],
		["languages", profile.languages.length > 0],
		["weekly availability", profile.availability.some((entry) => entry.is_available)]
	]);
}
function ProfileCompleteness({ value, to }) {
	const complete = value.percent === 100;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "mb-6 rounded-2xl border bg-card p-4 shadow-soft",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: complete ? "Profile complete" : "Complete your profile"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm font-semibold text-primary",
							children: [value.percent, "%"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 h-2 overflow-hidden rounded-full bg-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full bg-primary transition-all",
							style: { width: `${value.percent}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: complete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary" }), " Your ready-now profile details are complete."]
						}) : `Still needed: ${value.missing.join(", ")}.`
					})
				]
			}), !complete && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				size: "sm",
				variant: "outline",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to,
					children: "Complete profile"
				})
			})]
		})
	});
}
//#endregion
export { DialogHeader as a, ProfileCompleteness as c, DialogDescription as i, nannyCompleteness as l, Dialog as n, DialogTitle as o, DialogContent as r, DialogTrigger as s, BookingLifecycle as t, parentCompleteness as u };
