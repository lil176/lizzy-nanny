import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { I as Flag, K as CalendarDays, M as Languages, P as Heart, Q as BadgeCheck, S as MessageCircle, T as MapPin, Y as Cake, Z as Briefcase, a as UserRound, et as Award } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
import { i as SiteLayout } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as Badge } from "./badge-A8wBgrL8.mjs";
import { a as useFavourites, o as useRemoveFavourite, t as useAddFavourite } from "./qualifications-favourites-B4FTXxbj.mjs";
import { i as usePublicReviews } from "./reviews-DYEf5iBn.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useNanny } from "./marketplace-BUyPpe4b.mjs";
import { n as StarRating, r as VerificationBadge, t as AvailabilityDot } from "./Badges-D2m3Y5Zu.mjs";
import { t as Route } from "./nanny._id-ARLw15ZM.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/nanny._id-beSwmBzR.js
var import_jsx_runtime = require_jsx_runtime();
function NannyProfile() {
	const { id } = Route.useParams();
	const { data: nanny, isLoading, isError } = useNanny(id);
	const { user } = useAuth();
	const { data: favourites = [] } = useFavourites(user?.role === "parent");
	const addFavourite = useAddFavourite();
	const removeFavourite = useRemoveFavourite();
	const favourite = favourites.find((item) => String(item.nanny.id) === id);
	const { data: reviews = [] } = usePublicReviews(id);
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StateMessage, { message: "Loading verified nanny profile..." }) });
	if (isError || !nanny) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StateMessage, {
		message: "This verified nanny profile could not be found.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			className: "mt-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/discover",
				children: "Back to search"
			})
		})
	}) });
	const toggleFavourite = async () => {
		if (user?.role !== "parent") {
			toast("Log in as a parent to save nannies.");
			return;
		}
		try {
			if (favourite) {
				await removeFavourite.mutateAsync(favourite.id);
				toast.success("Removed from favourites.");
			} else {
				await addFavourite.mutateAsync(Number(id));
				toast.success("Saved to favourites.");
			}
		} catch (error) {
			toast.error(apiErrorMessage(error, "Favourite could not be updated."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-5xl px-4 py-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-8 md:grid-cols-[1fr_320px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-5 rounded-3xl border bg-card p-6 shadow-soft sm:flex-row sm:items-center",
						children: [nanny.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: nanny.photo,
							alt: nanny.name,
							className: "h-28 w-28 shrink-0 rounded-2xl object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid h-28 w-28 shrink-0 place-items-center rounded-2xl bg-gradient-soft",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-14 w-14 text-primary/45" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "text-2xl font-bold",
										children: nanny.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationBadge, { status: nanny.verification })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-muted-foreground",
									children: "Verified caregiver profile"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarRating, {
										rating: nanny.rating,
										count: nanny.reviewCount,
										size: "md"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvailabilityDot, { status: nanny.availability })]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "About",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: nanny.bio || "This nanny is still completing their public introduction."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									icon: Briefcase,
									label: "Experience",
									value: `${nanny.experienceYears} years`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									icon: Cake,
									label: "Age range",
									value: nanny.ageRange ? `${nanny.ageRange} years` : "Not listed"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									icon: MapPin,
									label: "Service area",
									value: nanny.serviceArea || "Not listed"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									icon: BadgeCheck,
									label: "Rate",
									value: `$${nanny.hourlyRate}/hr`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									icon: Languages,
									label: "Languages",
									value: nanny.languages.join(", ") || "Not listed"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Skills",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: nanny.skills.length ? nanny.skills.map((skill) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								className: "font-medium",
								children: skill
							}, skill)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "No skills have been listed yet."
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Weekly availability",
						children: nanny.availabilitySchedule.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-2 sm:grid-cols-2",
							children: nanny.availabilitySchedule.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between rounded-xl bg-muted/50 p-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 font-medium capitalize",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-4 w-4 text-primary" }), slot.day_of_week]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: slot.is_available ? `${slot.start_time?.slice(0, 5)}–${slot.end_time?.slice(0, 5)}` : "Unavailable"
								})]
							}, slot.id))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No weekly availability has been published yet."
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Certificates",
						children: nanny.qualifications.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: nanny.qualifications.map((qualification) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-muted/50 p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: qualification.title
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-muted-foreground",
									children: [qualification.issuer, " · verified"]
								})]
							}, qualification.id))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComingSoon, {
							icon: Award,
							text: "No staff-verified professional qualifications are published yet."
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: `Reviews (${nanny.reviewCount})`,
						children: reviews.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: reviews.map((review) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-muted/50 p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: review.parent_name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarRating, { rating: review.rating })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted-foreground",
									children: review.comment
								})]
							}, review.id))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComingSoon, {
							icon: MessageCircle,
							text: "No completed-booking reviews have been published yet."
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky top-20 space-y-3 rounded-3xl border bg-card p-6 shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-3xl font-bold",
						children: [
							"$",
							nanny.hourlyRate,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-base font-normal text-muted-foreground",
								children: "/hour"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						className: "w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/book/$id",
							params: { id: nanny.id },
							children: ["Book ", nanny.name.split(" ")[0]]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/messages",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4" }), "Message"]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: favourite ? "secondary" : "ghost",
							size: "sm",
							onClick: toggleFavourite,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `h-4 w-4 ${favourite ? "fill-current" : ""}` }), favourite ? "Saved" : "Save"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => toast("Reporting is coming in a future block."),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "h-4 w-4" }), "Report"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "pt-2 text-center text-xs text-muted-foreground",
						children: "Booking requests use server-calculated pricing."
					})
				]
			}) })]
		})
	}) });
}
function StateMessage({ message, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md px-4 py-24 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-muted-foreground",
			children: message
		}), children]
	});
}
function Section({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-3xl border bg-card p-6 shadow-soft",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-3 text-lg font-semibold",
			children: title
		}), children]
	});
}
function Stat({ icon: Icon, label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-muted/50 p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "mb-1 h-4 w-4 text-primary" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold",
				children: value
			})
		]
	});
}
function ComingSoon({ icon: Icon, text }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex gap-3 rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: text })]
	});
}
//#endregion
export { NannyProfile as component };
