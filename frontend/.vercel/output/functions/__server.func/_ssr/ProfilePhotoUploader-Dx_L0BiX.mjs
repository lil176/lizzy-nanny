import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { G as Camera, a as UserRound } from "../_libs/lucide-react.mjs";
import { n as Button } from "./Logo-DgLi9ALN.mjs";
import { x as useUploadProfilePhoto } from "./SiteLayout-C7Zb3RCb.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ProfilePhotoUploader-Dx_L0BiX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MAX_PHOTO_SIZE = 4 * 1024 * 1024;
var PHOTO_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp"
];
function profilePhotoValidation(file) {
	if (!PHOTO_TYPES.includes(file.type)) return "Choose a JPEG, PNG, or WebP image.";
	if (file.size > MAX_PHOTO_SIZE) return "Profile photos must be no larger than 4 MB.";
	return null;
}
function ProfilePhotoUploader({ currentPhoto, label }) {
	const upload = useUploadProfilePhoto();
	const [preview, setPreview] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => () => {
		if (preview) URL.revokeObjectURL(preview);
	}, [preview]);
	const choose = async (file) => {
		if (!file) return;
		const validation = profilePhotoValidation(file);
		if (validation) {
			toast.error(validation);
			return;
		}
		if (preview) URL.revokeObjectURL(preview);
		const nextPreview = URL.createObjectURL(file);
		setPreview(nextPreview);
		try {
			await upload.mutateAsync(file);
			toast.success("Profile photo updated.");
		} catch (error) {
			setPreview("");
			URL.revokeObjectURL(nextPreview);
			toast.error(apiErrorMessage(error, "Profile photo could not be uploaded."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-4 rounded-2xl bg-muted/40 p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid h-24 w-24 place-items-center overflow-hidden rounded-2xl border bg-background",
			children: preview || currentPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: preview || currentPhoto || "",
				alt: label,
				className: "h-full w-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-10 w-10 text-muted-foreground/50" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "JPEG, PNG, or WebP · maximum 4 MB"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				type: "button",
				variant: "outline",
				disabled: upload.isPending,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "cursor-pointer",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-4 w-4" }),
						" ",
						upload.isPending ? "Uploading..." : "Choose photo",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							"aria-label": `Choose ${label.toLowerCase()}`,
							className: "sr-only",
							type: "file",
							accept: "image/jpeg,image/png,image/webp",
							onChange: (event) => choose(event.target.files?.[0])
						})
					]
				})
			})]
		})]
	});
}
//#endregion
export { ProfilePhotoUploader as t };
