import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { I as Flag, R as Eye, W as Check, f as Siren, h as ShieldCheck, n as Wallet, q as CalendarClock, r as Users, t as X } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { a as useAdminVerification, h as useProtectedDocument, i as SiteLayout, o as useAdminVerificationAction, s as useAdminVerifications } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Badge } from "./badge-A8wBgrL8.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { l as useReportAction, n as useAdminReports, t as useAdminAlerts, u as useResolveAlert } from "./safety-CYurDBIV.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { t as Textarea } from "./textarea-DyBB8Vr8.mjs";
import { n as statusColor, t as StatCard } from "./statusColor-DSiv5KM_.mjs";
import { o as useBookings } from "./bookings-esCUvrwf.mjs";
import { n as useAdminQualifications, s as useReviewQualification } from "./qualifications-favourites-B4FTXxbj.mjs";
import { r as useModerateReview, t as useAdminReviews } from "./reviews-DYEf5iBn.mjs";
import { n as usePayments, t as useAdminPaymentAction } from "./payments-DLbfCu6T.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-BOQ75kdg.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AdminSafety() {
	const alerts = useAdminAlerts();
	const reports = useAdminReports();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-8 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2 text-xl font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Siren, { className: "h-5 w-5 text-destructive" }), " Safety queue"]
			}),
			(alerts.isError || reports.isError) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-destructive",
				children: "The safety queue could not be loaded."
			}),
			alerts.data?.length === 0 && reports.data?.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-dashed p-8 text-center text-muted-foreground",
				children: "No SOS alerts or reports."
			}),
			alerts.data?.map((alert) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertRow, { alert }, alert.id)),
			reports.data?.map((report) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportRow, { report }, report.id))
		]
	});
}
function AlertRow({ alert }) {
	const resolve = useResolveAlert();
	const open = !alert.resolved_at;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `space-y-2 rounded-2xl border bg-card p-4 shadow-soft ${open ? "border-destructive" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex-1 font-semibold",
					children: [
						"SOS · booking #",
						alert.booking,
						" · ",
						alert.raised_by_name,
						" (",
						alert.raised_by_role,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: open ? "destructive" : "secondary",
					children: open ? "open" : "resolved"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					new Date(alert.created_at).toLocaleString(),
					" · parent ",
					alert.parent_phone || "no phone",
					" · nanny ",
					alert.nanny_phone || "no phone",
					" · emergency contact ",
					alert.emergency_contact_name,
					" ",
					alert.emergency_contact_phone || "not saved"
				]
			}),
			alert.latitude && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "text-sm text-primary hover:underline",
				href: `https://www.openstreetmap.org/?mlat=${alert.latitude}&mlon=${alert.longitude}#map=17/${alert.latitude}/${alert.longitude}`,
				target: "_blank",
				rel: "noreferrer",
				children: "Open location"
			}),
			alert.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: alert.note
			}),
			open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resolution, { actions: [{
				label: "Resolve",
				run: (notes) => resolve.mutateAsync({
					id: alert.id,
					notes
				})
			}] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: ["Outcome: ", alert.resolution_notes]
			})
		]
	});
}
function ReportRow({ report }) {
	const act = useReportAction();
	const run = (action) => (notes) => act.mutateAsync({
		id: report.id,
		action,
		notes
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "space-y-2 rounded-2xl border bg-card p-4 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex-1 font-semibold",
						children: [
							"Report · booking #",
							report.booking,
							" · ",
							report.reporter_name,
							" (",
							report.reporter_role,
							") about",
							" ",
							report.reported_name
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "secondary",
						children: report.category.replace("_", " ")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: report.status })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: report.details
			}),
			report.status === "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resolution, { actions: [{
				label: "Resolve",
				run: run("resolve")
			}, {
				label: "Dismiss",
				run: run("dismiss")
			}] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: ["Outcome: ", report.admin_notes]
			})
		]
	});
}
function Resolution({ actions }) {
	const [notes, setNotes] = (0, import_react.useState)("");
	const apply = async (run) => {
		try {
			await run(notes.trim());
			toast.success("Updated.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "This could not be updated."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			"aria-label": "What was done",
			placeholder: "What was done?",
			className: "min-w-48 flex-1",
			maxLength: 1e3,
			value: notes,
			onChange: (event) => setNotes(event.target.value)
		}), actions.map((action) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			size: "sm",
			disabled: !notes.trim(),
			onClick: () => apply(action.run),
			children: action.label
		}, action.label))]
	});
}
function AdminDashboard() {
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const { data: submissions = [], isLoading } = useAdminVerifications(statusFilter);
	const { data: allSubmissions = [] } = useAdminVerifications("all");
	const { data: bookings = [] } = useBookings();
	const approve = useAdminVerificationAction("approve");
	const reject = useAdminVerificationAction("reject");
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const [rejectionNotes, setRejectionNotes] = (0, import_react.useState)("");
	const { data: selected } = useAdminVerification(selectedId);
	const pending = allSubmissions.filter((submission) => submission.status === "pending");
	const { data: qualifications = [] } = useAdminQualifications();
	const verifyQualification = useReviewQualification("verify");
	const rejectQualification = useReviewQualification("reject");
	const { data: reviews = [] } = useAdminReviews();
	const hideReview = useModerateReview("hide");
	const publishReview = useModerateReview("publish");
	const { data: payments = [] } = usePayments();
	const refundPayment = useAdminPaymentAction("refund");
	const payOut = useAdminPaymentAction("payout");
	const review = async (id, accepted) => {
		if (!accepted && !rejectionNotes.trim()) {
			toast.error("Add clear rejection notes for the nanny.");
			return;
		}
		try {
			await (accepted ? approve : reject).mutateAsync({
				id,
				notes: rejectionNotes.trim()
			});
			setRejectionNotes("");
			toast.success(accepted ? "Nanny approved." : "Verification rejected.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "This submission could not be reviewed."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Admin dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Real verification operations and booking oversight."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "my-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: ShieldCheck,
						label: "Pending verifications",
						value: String(pending.length),
						tone: "warning"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: CalendarClock,
						label: "Bookings",
						value: String(bookings.length),
						tone: "success"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: Users,
						label: "User management",
						value: "Future block",
						tone: "primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: Flag,
						label: "Reports",
						value: "Future block",
						tone: "pink"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-semibold",
							children: "Verification submissions"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "verification-status",
								children: "Status"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "verification-status",
								value: statusFilter,
								onChange: (event) => {
									setStatusFilter(event.target.value);
									setSelectedId(null);
								},
								className: "h-10 rounded-md border bg-background px-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All submissions"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "pending",
										children: "Pending"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "draft",
										children: "Draft"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "approved",
										children: "Approved"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "rejected",
										children: "Rejected"
									})
								]
							})]
						})]
					}),
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-2xl border p-8 text-center text-muted-foreground",
						children: "Loading submissions..."
					}),
					!isLoading && submissions.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-2xl border border-dashed p-8 text-center text-muted-foreground",
						children: "No verification submissions yet."
					}),
					submissions.map((submission) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid h-12 w-12 place-items-center rounded-xl bg-gradient-soft font-bold text-primary",
								children: ["#", submission.id]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold",
									children: [
										submission.nanny.first_name,
										" ",
										submission.nanny.last_name
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										submission.nanny.email,
										" · ",
										submission.document_count,
										"/3 documents"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								className: statusColor(submission.status),
								children: submission.status
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => setSelectedId(selectedId === submission.id ? null : submission.id),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" }),
									" ",
									selectedId === submission.id ? "Close" : "Review files"
								]
							}),
							submission.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => review(submission.id, true),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Approve"]
							}),
							selectedId === submission.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full space-y-4 border-t pt-4",
								children: [
									selected?.documents.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid gap-4 sm:grid-cols-3",
										children: selected.documents.map((document) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedDocument, {
											label: document.document_type.replaceAll("_", " "),
											fileUrl: document.file_url
										}, document.id))
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: "No documents have been uploaded for this draft."
									}),
									submission.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 rounded-2xl border bg-muted/30 p-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: `rejection-${submission.id}`,
												children: "Rejection notes"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												id: `rejection-${submission.id}`,
												value: rejectionNotes,
												onChange: (event) => setRejectionNotes(event.target.value),
												placeholder: "Explain exactly what must be corrected before resubmission."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												variant: "destructive",
												onClick: () => review(submission.id, false),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), " Reject with notes"]
											})
										]
									}),
									selected?.rejection_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "rounded-xl bg-destructive/10 p-3 text-sm text-destructive",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Previous rejection:" }),
											" ",
											selected.rejection_notes
										]
									})
								]
							})
						]
					}, submission.id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Pending qualifications"
					}),
					!qualifications.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-2xl border border-dashed p-8 text-center text-muted-foreground",
						children: "No qualification claims need review."
					}),
					qualifications.map((qualification) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: qualification.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										qualification.issuer,
										" · ",
										qualification.nanny_name || qualification.nanny_email,
										" · issued ",
										qualification.issued_on
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => verifyQualification.mutateAsync({ id: qualification.id }).then(() => toast.success("Qualification verified.")).catch((error) => toast.error(apiErrorMessage(error, "Could not verify qualification."))),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Verify"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => {
									const notes = window.prompt("Why is this qualification being rejected?");
									if (notes?.trim()) rejectQualification.mutateAsync({
										id: qualification.id,
										notes: notes.trim()
									}).then(() => toast.success("Qualification rejected.")).catch((error) => toast.error(apiErrorMessage(error, "Could not reject qualification.")));
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), " Reject"]
							})
						]
					}, qualification.id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Review moderation"
					}),
					!reviews.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-2xl border border-dashed p-8 text-center text-muted-foreground",
						children: "No completed-booking reviews yet."
					}),
					reviews.map((review) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold",
									children: [
										review.parent_name,
										" → ",
										review.nanny_name
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										review.rating,
										"/5 · ",
										review.comment
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: review.status }),
							review.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => hideReview.mutateAsync(review.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), " Hide"]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => publishReview.mutateAsync(review.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Publish"]
							})
						]
					}, review.id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "flex items-center gap-2 text-xl font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-5 w-5 text-primary" }), " Sandbox payments and payouts"]
					}),
					!payments.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-2xl border border-dashed p-8 text-center text-muted-foreground",
						children: "No sandbox payments yet."
					}),
					payments.map((payment) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold",
									children: [
										"#",
										payment.booking,
										" · ",
										payment.parent_name,
										" → ",
										payment.nanny_name
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										"$",
										payment.amount,
										" · commission $",
										payment.commission_amount,
										" · nanny $",
										payment.nanny_net_amount,
										" · ",
										payment.provider_reference
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: payment.status }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "secondary",
								children: ["Payout: ", payment.payout_status.replace("_", " ")]
							}),
							payment.status === "succeeded" && payment.payout_status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [payment.booking_status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => payOut.mutateAsync(payment.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Mark payout paid"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => refundPayment.mutateAsync(payment.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), " Refund"]
							})] })
						]
					}, payment.id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSafety, {})
		]
	}) });
}
function ProtectedDocument({ label, fileUrl }) {
	const { data: blob, isLoading, isError } = useProtectedDocument(fileUrl);
	const [src, setSrc] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!blob) return;
		const url = URL.createObjectURL(blob);
		setSrc(url);
		return () => URL.revokeObjectURL(url);
	}, [blob]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
		className: "overflow-hidden rounded-2xl border bg-muted/30",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "aspect-[4/3]",
			children: [
				isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid h-full place-items-center text-sm text-muted-foreground",
					children: "Loading securely..."
				}),
				isError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid h-full place-items-center p-4 text-center text-sm text-destructive",
					children: "Document could not be opened."
				}),
				src && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src,
					alt: label,
					className: "h-full w-full object-contain"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
			className: "border-t p-3 text-sm font-medium capitalize",
			children: label
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["admin"],
	staffOnly: true,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminDashboard, {})
});
//#endregion
export { SplitComponent as component };
