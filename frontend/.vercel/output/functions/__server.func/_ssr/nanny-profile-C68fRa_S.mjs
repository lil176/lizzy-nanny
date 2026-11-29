import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { K as CalendarDays, L as FileCheck, c as Trash2, o as Upload, v as Save } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { C as useVerification, S as useUploadVerificationDocument, _ as useSubmitVerification, d as useDeleteVerificationDocument, i as SiteLayout, l as useCreateAvailability, p as useMyProfile, u as useDeleteAvailability, v as useUpdateAvailability, y as useUpdateMyProfile } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Badge } from "./badge-A8wBgrL8.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { t as Textarea } from "./textarea-DyBB8Vr8.mjs";
import { i as useDeleteQualification, r as useCreateQualification } from "./qualifications-favourites-B4FTXxbj.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as useSkills, n as useLanguages } from "./marketplace-BUyPpe4b.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, l as AlertDialogTrigger, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BJur6gWB.mjs";
import { t as ProfilePhotoUploader } from "./ProfilePhotoUploader-Dx_L0BiX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/nanny-profile-C68fRa_S.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var documentLabels = {
	national_id_front: "National ID front",
	national_id_back: "National ID back",
	selfie: "Selfie"
};
function NannyProfileSettings() {
	const { data: profile, isLoading } = useMyProfile();
	const { data: skillCatalog = [] } = useSkills();
	const { data: languageCatalog = [] } = useLanguages();
	const { data: verification } = useVerification();
	const updateProfile = useUpdateMyProfile();
	const createAvailability = useCreateAvailability();
	const updateAvailability = useUpdateAvailability();
	const deleteAvailability = useDeleteAvailability();
	const upload = useUploadVerificationDocument();
	const deleteDocument = useDeleteVerificationDocument();
	const submitVerification = useSubmitVerification();
	const createQualification = useCreateQualification();
	const deleteQualification = useDeleteQualification();
	const [day, setDay] = (0, import_react.useState)("monday");
	const [start, setStart] = (0, import_react.useState)("08:00");
	const [end, setEnd] = (0, import_react.useState)("18:00");
	const [skillIds, setSkillIds] = (0, import_react.useState)(null);
	const [languageIds, setLanguageIds] = (0, import_react.useState)(null);
	const [editingSlot, setEditingSlot] = (0, import_react.useState)(null);
	const [editStart, setEditStart] = (0, import_react.useState)("");
	const [editEnd, setEditEnd] = (0, import_react.useState)("");
	const [qualificationTitle, setQualificationTitle] = (0, import_react.useState)("");
	const [qualificationIssuer, setQualificationIssuer] = (0, import_react.useState)("");
	const [qualificationIssuedOn, setQualificationIssuedOn] = (0, import_react.useState)("");
	const [qualificationExpiresOn, setQualificationExpiresOn] = (0, import_react.useState)("");
	if (isLoading || !profile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-20 text-center text-muted-foreground",
		children: "Loading nanny profile..."
	}) });
	const saveProfile = async (event) => {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		try {
			await updateProfile.mutateAsync({
				bio: String(form.get("bio") || ""),
				date_of_birth: String(form.get("date_of_birth") || "") || null,
				service_area: String(form.get("service_area") || ""),
				experience_years: Number(form.get("experience_years")),
				hourly_rate: String(form.get("hourly_rate")),
				availability_status: String(form.get("availability_status")),
				skill_ids: skillIds ?? profile.skills.map((item) => item.id),
				language_ids: languageIds ?? profile.languages.map((item) => item.id)
			});
			toast.success("Profile saved.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Could not save profile."));
		}
	};
	const addAvailability = async () => {
		try {
			await createAvailability.mutateAsync({
				day_of_week: day,
				start_time: start,
				end_time: end,
				is_available: true
			});
			toast.success("Availability added.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "That day may already exist or the time range is invalid."));
		}
	};
	const uploadFile = async (document_type, file) => {
		if (!file) return;
		try {
			await upload.mutateAsync({
				document_type,
				file
			});
			toast.success("Document uploaded securely.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Upload a valid JPEG or PNG under 4 MB."));
		}
	};
	const saveAvailability = async (slot) => {
		try {
			await updateAvailability.mutateAsync({
				id: slot.id,
				start_time: editStart,
				end_time: editEnd,
				is_available: slot.is_available
			});
			setEditingSlot(null);
			toast.success("Availability updated.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Please use a valid time range."));
		}
	};
	const removeAvailability = async (id) => {
		try {
			await deleteAvailability.mutateAsync(id);
			toast.success("Availability removed.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Availability could not be removed."));
		}
	};
	const removeDocument = async (id) => {
		try {
			await deleteDocument.mutateAsync(id);
			toast.success("Document removed securely.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Submitted documents cannot be changed until review is complete."));
		}
	};
	const toggleAvailability = async (slot) => {
		try {
			await updateAvailability.mutateAsync({
				id: slot.id,
				start_time: slot.is_available ? null : "08:00",
				end_time: slot.is_available ? null : "18:00",
				is_available: !slot.is_available
			});
			toast.success(slot.is_available ? "Availability disabled." : "Availability enabled.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Availability status could not be changed."));
		}
	};
	const addQualification = async () => {
		try {
			await createQualification.mutateAsync({
				title: qualificationTitle,
				issuer: qualificationIssuer,
				issued_on: qualificationIssuedOn,
				expires_on: qualificationExpiresOn || null
			});
			setQualificationTitle("");
			setQualificationIssuer("");
			setQualificationIssuedOn("");
			setQualificationExpiresOn("");
			toast.success("Qualification submitted for staff review.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Check the qualification details and try again."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-8 px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold",
				children: "Nanny profile & verification"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Manage the real information parents and reviewers rely on."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: saveProfile,
				className: "space-y-4 rounded-3xl border bg-card p-6 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Public profile"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfilePhotoUploader, {
						currentPhoto: profile.profile_photo,
						label: "Public nanny photo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "bio",
							children: "About you"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "bio",
							name: "bio",
							defaultValue: profile.bio
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "date_of_birth",
									children: "Date of birth"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "date_of_birth",
									name: "date_of_birth",
									type: "date",
									defaultValue: profile.date_of_birth || ""
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Private. Parents see only an age range."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "service_area",
									children: "Service area"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "service_area",
									name: "service_area",
									defaultValue: profile.service_area,
									placeholder: "For example: Avondale, Harare"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Use a suburb or district, never your street address."
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "experience_years",
									children: "Years of experience"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "experience_years",
									name: "experience_years",
									type: "number",
									min: "0",
									defaultValue: profile.experience_years
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "hourly_rate",
									children: "Hourly rate (USD)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "hourly_rate",
									name: "hourly_rate",
									type: "number",
									min: "0",
									step: "0.01",
									defaultValue: profile.hourly_rate
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "availability_status",
									children: "Availability status"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									id: "availability_status",
									name: "availability_status",
									defaultValue: profile.availability_status,
									className: "h-10 w-full rounded-md border bg-background px-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "available",
											children: "Available"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "limited",
											children: "Limited"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "unavailable",
											children: "Unavailable"
										})
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogChoices, {
						title: "Skills",
						items: skillCatalog,
						selected: skillIds ?? profile.skills.map((item) => item.id),
						onChange: setSkillIds
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogChoices, {
						title: "Languages",
						items: languageCatalog,
						selected: languageIds ?? profile.languages.map((item) => item.id),
						onChange: setLanguageIds
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }), " Save profile"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 rounded-3xl border bg-card p-6 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Qualifications"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Add professional claims for separate staff review. Identity documents are never reused here."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Qualification title",
								placeholder: "Qualification title",
								value: qualificationTitle,
								onChange: (event) => setQualificationTitle(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Qualification issuer",
								placeholder: "Issuer",
								value: qualificationIssuer,
								onChange: (event) => setQualificationIssuer(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Qualification issue date",
								type: "date",
								value: qualificationIssuedOn,
								onChange: (event) => setQualificationIssuedOn(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Qualification expiry date",
								type: "date",
								value: qualificationExpiresOn,
								onChange: (event) => setQualificationExpiresOn(event.target.value)
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						disabled: !qualificationTitle.trim() || !qualificationIssuer.trim() || !qualificationIssuedOn || createQualification.isPending,
						onClick: addQualification,
						children: "Add qualification"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [profile.qualifications.map((qualification) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: qualification.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-muted-foreground",
										children: [
											qualification.issuer,
											" · issued ",
											qualification.issued_on
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: qualification.status })]
								}),
								qualification.rejection_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-destructive",
									children: qualification.rejection_notes
								}),
								qualification.status !== "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									className: "mt-3",
									size: "sm",
									variant: "ghost",
									onClick: () => deleteQualification.mutateAsync(qualification.id),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" }), " Remove"]
								})
							]
						}, qualification.id)), !profile.qualifications.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No qualification claims yet."
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 rounded-3xl border bg-card p-6 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "flex items-center gap-2 text-xl font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-5 w-5 text-primary" }), " Weekly availability"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "For overnight care, set an end time earlier than the start time. It then runs into the next morning."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: day,
								onChange: (e) => setDay(e.target.value),
								className: "h-10 rounded-md border bg-background px-3",
								children: [
									"monday",
									"tuesday",
									"wednesday",
									"thursday",
									"friday",
									"saturday",
									"sunday"
								].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: item,
									children: item
								}, item))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "time",
								value: start,
								onChange: (e) => setStart(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "time",
								value: end,
								onChange: (e) => setEnd(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								onClick: addAvailability,
								children: "Add day"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2",
						children: profile.availability.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `flex flex-wrap items-center gap-3 rounded-xl p-3 text-sm ${slot.is_available ? "bg-muted/50" : "bg-muted/20 text-muted-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-24 capitalize font-medium",
								children: slot.day_of_week
							}), editingSlot === slot.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									"aria-label": `${slot.day_of_week} start time`,
									className: "w-32",
									type: "time",
									value: editStart,
									onChange: (event) => setEditStart(event.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									"aria-label": `${slot.day_of_week} end time`,
									className: "w-32",
									type: "time",
									value: editEnd,
									onChange: (event) => setEditEnd(event.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									onClick: () => saveAvailability(slot),
									children: "Save"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => setEditingSlot(null),
									children: "Cancel"
								})
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex-1",
									children: slot.is_available ? `${slot.start_time?.slice(0, 5)}–${slot.end_time?.slice(0, 5)} · Enabled` : "Disabled — enable to set an 08:00–18:00 window"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => toggleAvailability(slot),
									children: slot.is_available ? "Disable" : "Enable"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									disabled: !slot.is_available,
									onClick: () => {
										setEditingSlot(slot.id);
										setEditStart(slot.start_time?.slice(0, 5) || "08:00");
										setEditEnd(slot.end_time?.slice(0, 5) || "18:00");
									},
									children: "Edit"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDelete, {
									label: `Remove ${slot.day_of_week} availability`,
									description: "This permanently removes this weekly availability slot.",
									onConfirm: () => removeAvailability(slot.id)
								})
							] })]
						}, slot.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 rounded-3xl border bg-card p-6 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "flex items-center gap-2 text-xl font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheck, { className: "h-5 w-5 text-primary" }), " Identity verification"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: verification?.status || "loading" })]
					}),
					verification?.rejection_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-xl bg-destructive/10 p-3 text-sm text-destructive",
						children: verification.rejection_notes
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Files are private and accessible only to you and staff reviewers. JPEG/PNG, maximum 4 MB."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: Object.entries(documentLabels).map(([type, label]) => {
							const document = verification?.documents.find((item) => item.document_type === type);
							const editable = ["draft", "rejected"].includes(verification?.status || "");
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-2xl border p-4 text-center hover:bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: editable ? "cursor-pointer" : "cursor-not-allowed",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "mx-auto mb-2 h-5 w-5 text-primary" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-medium",
											children: label
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: document ? "Uploaded — choose to replace" : "Choose image"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "sr-only",
											type: "file",
											accept: "image/jpeg,image/png",
											disabled: !editable,
											onChange: (e) => uploadFile(type, e.target.files?.[0])
										})
									]
								}), document && editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute right-1 top-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDelete, {
										label: `Remove ${label}`,
										description: `This permanently removes the uploaded ${label.toLowerCase()}.`,
										onConfirm: () => removeDocument(document.id)
									})
								})]
							}, type);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: () => submitVerification.mutateAsync().then(() => toast.success("Verification submitted.")).catch(() => toast.error("Upload all three required images first.")),
						disabled: verification?.documents.length !== 3 || !["draft", "rejected"].includes(verification?.status || ""),
						children: "Submit for review"
					})
				]
			})
		]
	}) });
}
function CatalogChoices({ title, items, selected, onChange }) {
	const toggle = (id) => onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
			className: "text-sm font-medium",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: `cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors ${selected.includes(item.id) ? "border-primary bg-primary/10 text-primary" : "hover:bg-muted"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "sr-only",
					type: "checkbox",
					checked: selected.includes(item.id),
					onChange: () => toggle(item.id)
				}), item.name]
			}, item.id))
		})]
	});
}
function ConfirmDelete({ label, description, onConfirm }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			"aria-label": label,
			size: "icon",
			variant: "ghost",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Are you sure?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [description, " This action cannot be undone."] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Keep it" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
		className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
		onClick: onConfirm,
		children: "Remove permanently"
	})] })] })] });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["nanny"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NannyProfileSettings, {})
});
//#endregion
export { SplitComponent as component };
