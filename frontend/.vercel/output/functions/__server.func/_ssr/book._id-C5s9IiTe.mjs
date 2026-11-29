import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { K as CalendarDays, a as UserRound, z as Clock } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { i as SiteLayout } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { t as Textarea } from "./textarea-DyBB8Vr8.mjs";
import { c as useCreateBooking, r as buildBookingRequest } from "./bookings-esCUvrwf.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Route } from "./book._id-BdlgghRw.mjs";
import { i as useNanny } from "./marketplace-BUyPpe4b.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/book._id-C5s9IiTe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function BookingFlow() {
	const { id } = Route.useParams();
	const navigate = useNavigate();
	const { data: nanny, isLoading, isError } = useNanny(id);
	const createBooking = useCreateBooking();
	const [date, setDate] = (0, import_react.useState)("");
	const [startTime, setStartTime] = (0, import_react.useState)("");
	const [duration, setDuration] = (0, import_react.useState)(4);
	const [notes, setNotes] = (0, import_react.useState)("");
	const endTime = (0, import_react.useMemo)(() => {
		if (!startTime) return "";
		const [hours, minutes] = startTime.split(":").map(Number);
		const end = (hours + duration) * 60 + minutes;
		return `${String(Math.floor(end / 60) % 24).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;
	}, [duration, startTime]);
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Message, { text: "Loading nanny availability..." }) });
	if (isError || !nanny) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Message, { text: "This nanny is not available for booking." }) });
	const submit = async (event) => {
		event.preventDefault();
		try {
			const booking = await createBooking.mutateAsync(buildBookingRequest({
				nannyId: nanny.id,
				date,
				startTime,
				endTime,
				notes
			}));
			toast.success(`Booking request #${booking.id} sent.`);
			navigate({ to: "/dashboard" });
		} catch (error) {
			toast.error(apiErrorMessage(error, "Could not create this booking."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, {
		hideFooter: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-3xl px-4 py-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 md:grid-cols-[1fr_280px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "space-y-5 rounded-3xl border bg-card p-6 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-bold",
							children: "Request a booking"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: "The nanny must accept before the booking is confirmed."
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
								htmlFor: "date",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "mr-1 inline h-4 w-4" }), " Date"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "date",
								type: "date",
								required: true,
								value: date,
								min: (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA", { timeZone: "Africa/Harare" }),
								onChange: (e) => setDate(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
									htmlFor: "start",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "mr-1 inline h-4 w-4" }), " Start"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "start",
									type: "time",
									required: true,
									value: startTime,
									onChange: (e) => setStartTime(e.target.value)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "duration",
									children: "Duration"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									id: "duration",
									value: duration,
									onChange: (e) => setDuration(Number(e.target.value)),
									className: "h-10 w-full rounded-md border bg-background px-3 text-sm",
									children: [
										2,
										3,
										4,
										6,
										8
									].map((hours) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: hours,
										children: [hours, " hours"]
									}, hours))
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-muted/50 p-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Requested window: "
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								startTime || "—",
								"–",
								endTime || "—",
								endTime && endTime < startTime ? " (next day)" : ""
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "notes",
								children: "Care notes (optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "notes",
								value: notes,
								onChange: (e) => setNotes(e.target.value),
								placeholder: "Children's ages, allergies and special instructions..."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							size: "lg",
							className: "w-full",
							disabled: createBooking.isPending,
							children: createBooking.isPending ? "Sending request..." : "Send booking request"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "h-fit rounded-3xl border bg-card p-6 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [nanny.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: nanny.photo,
							alt: nanny.name,
							className: "h-14 w-14 rounded-xl object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid h-14 w-14 place-items-center rounded-xl bg-gradient-soft",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-7 w-7 text-primary/50" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: nanny.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"$",
								nanny.hourlyRate,
								"/hr"
							]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 border-t pt-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Server estimate"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-2xl font-bold",
								children: ["$", (duration * nanny.hourlyRate).toFixed(2)]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted-foreground",
								children: "The Django response is authoritative. Payments are not collected in this block."
							})
						]
					})]
				})]
			})
		})
	});
}
function Message({ text }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-md px-4 py-24 text-center text-muted-foreground",
		children: text
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["parent"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingFlow, {})
});
//#endregion
export { SplitComponent as component };
