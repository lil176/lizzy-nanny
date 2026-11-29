import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { h as ShieldCheck, v as Save } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { b as useUpdateParentProfile, i as SiteLayout, m as useParentProfile } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { t as Label } from "./label-Cm5tO-sU.mjs";
import { t as Textarea } from "./textarea-DyBB8Vr8.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as ProfilePhotoUploader } from "./ProfilePhotoUploader-Dx_L0BiX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/parent-profile-EsUnPUTr.js
var import_jsx_runtime = require_jsx_runtime();
function ParentProfileSettings() {
	const { data: profile, isLoading } = useParentProfile();
	const update = useUpdateParentProfile();
	if (isLoading || !profile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-20 text-center text-muted-foreground",
		children: "Loading parent profile..."
	}) });
	const save = async (event) => {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		try {
			await update.mutateAsync({
				address: String(form.get("address") || ""),
				emergency_contact_name: String(form.get("emergency_contact_name") || ""),
				emergency_contact_phone: String(form.get("emergency_contact_phone") || "")
			});
			toast.success("Parent profile saved.");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Please check the profile details and try again."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-6 px-4 py-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-3xl font-bold",
			children: "Parent profile"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-muted-foreground",
			children: "Keep your household and emergency information ready for bookings."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: save,
			className: "space-y-5 rounded-3xl border bg-card p-6 shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfilePhotoUploader, {
					currentPhoto: profile.profile_photo,
					label: "Parent profile photo"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "address",
						children: "Home address"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "address",
						name: "address",
						defaultValue: profile.address,
						placeholder: "Your household address"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "emergency_contact_name",
							children: "Emergency contact"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "emergency_contact_name",
							name: "emergency_contact_name",
							defaultValue: profile.emergency_contact_name
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "emergency_contact_phone",
							children: "Emergency phone"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "emergency_contact_phone",
							name: "emergency_contact_phone",
							type: "tel",
							defaultValue: profile.emergency_contact_phone
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3 rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mt-0.5 h-5 w-5 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This information belongs to your private account. Precise map positioning remains a future product decision and is not exposed here." })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					disabled: update.isPending,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }), " Save profile"]
				})
			]
		})]
	}) });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
	roles: ["parent"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParentProfileSettings, {})
});
//#endregion
export { SplitComponent as component };
