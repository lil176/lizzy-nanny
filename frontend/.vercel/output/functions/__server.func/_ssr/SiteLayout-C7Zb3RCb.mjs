import { r as __toESM } from "../_runtime.mjs";
import { i as apiRequest, n as apiBlobRequest } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Link, u as useLocation } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime, _ as DialogTrigger, d as DialogClose, f as DialogContent, g as DialogTitle, h as DialogPortal, m as DialogOverlay, p as DialogDescription, u as Dialog } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { C as Menu, D as LogOut, t as X } from "../_libs/lucide-react.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { a as cn, n as Button, r as Logo, t as BackButton } from "./Logo-DgLi9ALN.mjs";
import { n as useAuth } from "./auth-DKLIx__y.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { f as usePresence } from "./presence-CaD58Owv.mjs";
import { n as AvatarFallback$1, r as AvatarImage$1, t as Avatar$1 } from "../_libs/radix-ui__react-avatar.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SiteLayout-C7Zb3RCb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Sheet = Dialog;
var SheetTrigger = DialogTrigger;
var SheetClose = DialogClose;
var SheetPortal = DialogPortal;
var SheetOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
SheetOverlay.displayName = DialogOverlay.displayName;
var sheetVariants = cva("fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out", {
	variants: { side: {
		top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
		bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
		left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
		right: "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm"
	} },
	defaultVariants: { side: "right" }
});
var SheetContent = import_react.forwardRef(({ side = "right", className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
	ref,
	className: cn(sheetVariants({ side }), className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	}), children]
})] }));
SheetContent.displayName = DialogContent.displayName;
var SheetHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
SheetHeader.displayName = "SheetHeader";
var SheetFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
SheetFooter.displayName = "SheetFooter";
var SheetTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
	ref,
	className: cn("text-lg font-semibold text-foreground", className),
	...props
}));
SheetTitle.displayName = DialogTitle.displayName;
var SheetDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
SheetDescription.displayName = DialogDescription.displayName;
function useIdentityProfile(role) {
	return useQuery({
		queryKey: ["identity-profile", role],
		queryFn: () => apiRequest("/api/profiles/me/"),
		enabled: role === "parent" || role === "nanny"
	});
}
function useMyProfile() {
	return useQuery({
		queryKey: ["my-profile"],
		queryFn: () => apiRequest("/api/profiles/me/")
	});
}
function useUpdateMyProfile() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (payload) => apiRequest("/api/profiles/me/", {
			method: "PATCH",
			body: JSON.stringify(payload)
		}),
		onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] })
	});
}
function useParentProfile() {
	return useQuery({
		queryKey: ["parent-profile"],
		queryFn: () => apiRequest("/api/profiles/me/")
	});
}
function useUpdateParentProfile() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (payload) => apiRequest("/api/profiles/me/", {
			method: "PATCH",
			body: JSON.stringify(payload)
		}),
		onSuccess: () => client.invalidateQueries({ queryKey: ["parent-profile"] })
	});
}
function useUploadProfilePhoto() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (file) => {
			const body = new FormData();
			body.append("profile_photo", file);
			return apiRequest("/api/profiles/me/", {
				method: "PATCH",
				body
			});
		},
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["my-profile"] });
			client.invalidateQueries({ queryKey: ["parent-profile"] });
			client.invalidateQueries({ queryKey: ["public-nannies"] });
			client.invalidateQueries({ queryKey: ["public-nanny"] });
			client.invalidateQueries({ queryKey: ["identity-profile"] });
		}
	});
}
function useCreateAvailability() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (payload) => apiRequest("/api/profiles/me/availability/", {
			method: "POST",
			body: JSON.stringify(payload)
		}),
		onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] })
	});
}
function useUpdateAvailability() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: ({ id, ...payload }) => apiRequest(`/api/profiles/me/availability/${id}/`, {
			method: "PATCH",
			body: JSON.stringify(payload)
		}),
		onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] })
	});
}
function useDeleteAvailability() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiRequest(`/api/profiles/me/availability/${id}/`, { method: "DELETE" }),
		onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] })
	});
}
function useVerification() {
	return useQuery({
		queryKey: ["my-verification"],
		queryFn: () => apiRequest("/api/verification/me/", {
			method: "POST",
			body: "{}"
		})
	});
}
function useUploadVerificationDocument() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: ({ document_type, file }) => {
			const body = new FormData();
			body.append("document_type", document_type);
			body.append("file", file);
			return apiRequest("/api/verification/me/documents/", {
				method: "POST",
				body
			});
		},
		onSuccess: () => client.invalidateQueries({ queryKey: ["my-verification"] })
	});
}
function useDeleteVerificationDocument() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiRequest(`/api/verification/me/documents/${id}/`, { method: "DELETE" }),
		onSuccess: () => client.invalidateQueries({ queryKey: ["my-verification"] })
	});
}
function useSubmitVerification() {
	const client = useQueryClient();
	return useMutation({
		mutationFn: () => apiRequest("/api/verification/me/submit/", {
			method: "POST",
			body: "{}"
		}),
		onSuccess: () => client.invalidateQueries({ queryKey: ["my-verification"] })
	});
}
function useAdminVerifications(status = "all") {
	const query = status === "all" ? "" : `?status=${status}`;
	return useQuery({
		queryKey: ["admin-verifications", status],
		queryFn: () => apiRequest(`/api/verification/admin/submissions/${query}`)
	});
}
function useAdminVerification(id) {
	return useQuery({
		queryKey: ["admin-verification", id],
		queryFn: () => apiRequest(`/api/verification/admin/submissions/${id}/`),
		enabled: id !== null
	});
}
function useProtectedDocument(fileUrl) {
	return useQuery({
		queryKey: ["protected-document", fileUrl],
		queryFn: () => apiBlobRequest(fileUrl),
		enabled: Boolean(fileUrl)
	});
}
function useAdminVerificationAction(action) {
	const client = useQueryClient();
	return useMutation({
		mutationFn: ({ id, notes }) => apiRequest(`/api/verification/admin/submissions/${id}/${action}/`, {
			method: "POST",
			body: JSON.stringify(action === "reject" ? { rejection_notes: notes || "Documents require resubmission." } : {})
		}),
		onSuccess: () => {
			client.invalidateQueries({ queryKey: ["admin-verifications"] });
			client.invalidateQueries({ queryKey: ["admin-verification"] });
		}
	});
}
var Avatar = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar$1, {
	ref,
	className: cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full", className),
	...props
}));
Avatar.displayName = Avatar$1.displayName;
var AvatarImage = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage$1, {
	ref,
	className: cn("aspect-square h-full w-full", className),
	...props
}));
AvatarImage.displayName = AvatarImage$1.displayName;
var AvatarFallback = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback$1, {
	ref,
	className: cn("flex h-full w-full items-center justify-center rounded-full bg-muted", className),
	...props
}));
AvatarFallback.displayName = AvatarFallback$1.displayName;
function useConversations(enabled = true) {
	return useQuery({
		queryKey: ["conversations"],
		queryFn: () => apiRequest("/api/bookings/conversations/"),
		enabled,
		refetchInterval: 15e3
	});
}
function useMessages(bookingId) {
	const client = useQueryClient();
	return useQuery({
		queryKey: ["messages", bookingId],
		queryFn: async () => {
			const messages = await apiRequest(`/api/bookings/${bookingId}/messages/`);
			await client.invalidateQueries({ queryKey: ["conversations"] });
			return messages;
		},
		enabled: bookingId !== null,
		refetchInterval: 8e3
	});
}
function useSendMessage(bookingId) {
	const client = useQueryClient();
	return useMutation({
		mutationFn: (body) => apiRequest(`/api/bookings/${bookingId}/messages/`, {
			method: "POST",
			body: JSON.stringify({ body })
		}),
		onSuccess: async () => {
			await client.invalidateQueries({ queryKey: ["messages", bookingId] });
			await client.invalidateQueries({ queryKey: ["conversations"] });
		}
	});
}
var links = [
	{
		to: "/discover",
		label: "Find a nanny"
	},
	{
		to: "/dashboard",
		label: "Dashboard"
	},
	{
		to: "/messages",
		label: "Messages"
	}
];
function Navbar() {
	const { user, loading, logout: endSession } = useAuth();
	const { goOffline } = usePresence();
	const logout = async () => {
		await goOffline();
		endSession();
	};
	const roleLinks = user?.role === "nanny" ? [
		{
			to: "/jobs",
			label: "Find jobs"
		},
		links[1],
		links[2]
	] : [{
		to: "/request",
		label: "Request care"
	}, ...links];
	const { data: identityProfile } = useIdentityProfile(user?.role);
	const { data: conversations = [] } = useConversations(Boolean(user && !user.is_staff));
	const unreadMessages = conversations.reduce((total, conversation) => total + conversation.unread_count, 0);
	const dashboardPath = user?.is_staff ? "/admin" : user?.role === "nanny" ? "/nanny-dashboard" : "/dashboard";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-40 border-b bg-background/80 backdrop-blur-lg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "hidden items-center gap-1 md:flex",
					children: roleLinks.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: l.to,
							activeProps: { className: "text-primary font-semibold" },
							children: [l.label, l.to === "/messages" && unreadMessages > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground",
								children: unreadMessages
							})]
						})
					}, l.to))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden items-center gap-2 md:flex",
					children: !loading && user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: dashboardPath,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
								className: "h-6 w-6",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
									src: identityProfile?.profile_photo || void 0,
									alt: ""
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AvatarFallback, {
									className: "text-[10px]",
									children: [user.first_name.slice(0, 1), user.last_name.slice(0, 1)]
								})]
							}), user.first_name]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: logout,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), "Log out"]
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							children: "Log in"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							search: { mode: "register" },
							children: "Sign up"
						})
					})] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
					asChild: true,
					className: "md:hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						"aria-label": "Open menu",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetContent, {
					side: "right",
					className: "w-72",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-col gap-2",
						children: [roleLinks.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "ghost",
								className: "justify-start",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: l.to,
									children: [l.label, l.to === "/messages" && unreadMessages > 0 ? ` (${unreadMessages})` : ""]
								})
							})
						}, l.to)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 flex flex-col gap-2 border-t pt-4",
							children: !loading && user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: dashboardPath,
										children: [user.first_name, "'s dashboard"]
									})
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									onClick: logout,
									children: "Log out"
								})
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/auth",
										children: "Log in"
									})
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/auth",
										search: { mode: "register" },
										children: "Sign up"
									})
								})
							})] })
						})]
					})
				})] })
			]
		})
	});
}
function Footer() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		className: "border-t bg-muted/40",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "On-demand, verified childcare you can trust. Book a nanny in minutes."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FooterCol, {
					title: "Parents",
					items: [
						["Find a nanny", "/discover"],
						["How it works", "/"],
						["Dashboard", "/dashboard"]
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FooterCol, {
					title: "Nannies",
					items: [
						["Become a nanny", "/auth"],
						["Nanny dashboard", "/nanny-dashboard"],
						["Safety", "/safety"]
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FooterCol, {
					title: "Company",
					items: [
						["Admin", "/admin"],
						["Support", "/messages"],
						["Trust & safety", "/safety"]
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-t py-4 text-center text-xs text-muted-foreground",
			children: [
				"© ",
				(/* @__PURE__ */ new Date()).getFullYear(),
				" Nanny Go. All rights reserved."
			]
		})]
	});
}
function FooterCol({ title, items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
			className: "text-sm font-semibold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2 text-sm text-muted-foreground",
			children: items.map(([label, to]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to,
				className: "transition-colors hover:text-foreground",
				children: label
			}) }, label))
		})]
	});
}
function SiteLayout({ children, hideFooter = false }) {
	const isHome = useLocation({ select: (location) => location.pathname === "/" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-screen flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navbar, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "flex-1",
				children: [!isHome && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto max-w-6xl px-4 pt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackButton, { className: "-ml-3" })
				}), children]
			}),
			!hideFooter && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footer, {})
		]
	});
}
//#endregion
export { useVerification as C, useUploadVerificationDocument as S, useSubmitVerification as _, useAdminVerification as a, useUpdateParentProfile as b, useConversations as c, useDeleteVerificationDocument as d, useMessages as f, useSendMessage as g, useProtectedDocument as h, SiteLayout as i, useCreateAvailability as l, useParentProfile as m, AvatarFallback as n, useAdminVerificationAction as o, useMyProfile as p, AvatarImage as r, useAdminVerifications as s, Avatar as t, useDeleteAvailability as u, useUpdateAvailability as v, useUploadProfilePhoto as x, useUpdateMyProfile as y };
