import { r as __toESM } from "../_runtime.mjs";
import { r as apiErrorMessage } from "./api-Dbp-lAMy.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { _ as Search, g as Send } from "../_libs/lucide-react.mjs";
import { a as cn, n as Button } from "./Logo-DgLi9ALN.mjs";
import { c as useConversations, f as useMessages, g as useSendMessage, i as SiteLayout, n as AvatarFallback, t as Avatar } from "./SiteLayout-C7Zb3RCb.mjs";
import { t as ProtectedPage } from "./ProtectedPage-BYpOUpYw.mjs";
import { t as Input } from "./input-C8uDJffQ.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/messages-jENkEgVx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Messages() {
	const { data: conversations = [], isLoading } = useConversations();
	const [activeId, setActiveId] = (0, import_react.useState)(null);
	const [search, setSearch] = (0, import_react.useState)("");
	const [draft, setDraft] = (0, import_react.useState)("");
	const endRef = (0, import_react.useRef)(null);
	const active = conversations.find((conversation) => conversation.booking === activeId) ?? conversations[0];
	const { data: messages = [], isLoading: messagesLoading } = useMessages(active?.booking ?? null);
	const sendMessage = useSendMessage(active?.booking ?? null);
	(0, import_react.useEffect)(() => {
		if (!activeId && conversations[0]) setActiveId(conversations[0].booking);
	}, [activeId, conversations]);
	(0, import_react.useEffect)(() => {
		endRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages.length, active?.booking]);
	const visibleConversations = (0, import_react.useMemo)(() => conversations.filter((conversation) => conversation.other_name.toLowerCase().includes(search.toLowerCase())), [conversations, search]);
	const send = async () => {
		const body = draft.trim();
		if (!body || !active) return;
		try {
			await sendMessage.mutateAsync(body);
			setDraft("");
		} catch (error) {
			toast.error(apiErrorMessage(error, "Unable to send this message."));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedPage, {
		roles: ["parent", "nanny"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLayout, {
			hideFooter: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-6xl px-4 py-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-bold",
							children: "Messages"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Private conversations are available only between participants in confirmed bookings."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid h-[70vh] overflow-hidden rounded-3xl border shadow-soft md:grid-cols-[300px_1fr]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden flex-col border-r bg-card md:flex",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "border-b p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										"aria-label": "Search chats",
										placeholder: "Search chats",
										className: "pl-9",
										value: search,
										onChange: (event) => setSearch(event.target.value)
									})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 overflow-y-auto",
								children: [visibleConversations.map((conversation) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setActiveId(conversation.booking),
									className: cn("flex w-full items-center gap-3 border-b p-3 text-left transition-colors hover:bg-muted", active?.booking === conversation.booking && "bg-muted"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: conversation.other_name.slice(0, 1) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "truncate font-medium",
												children: conversation.other_name
											}), conversation.unread_count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground",
												children: conversation.unread_count
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate text-sm text-muted-foreground",
											children: conversation.last_message?.body ?? `Booking #${conversation.booking}`
										})]
									})]
								}, conversation.booking)), !isLoading && !visibleConversations.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "p-5 text-sm text-muted-foreground",
									children: "No confirmed booking conversations yet."
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col bg-background",
							children: active ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 border-b bg-card p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: active.other_name.slice(0, 1) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: active.other_name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											"Booking #",
											active.booking,
											" · ",
											active.booking_status.replace("_", " ")
										]
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 space-y-3 overflow-y-auto bg-gradient-soft p-4",
									children: [
										messagesLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-center text-sm text-muted-foreground",
											children: "Loading conversation…"
										}),
										!messagesLoading && !messages.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-center text-sm text-muted-foreground",
											children: "Start this booking conversation."
										}),
										messages.map((message) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: cn("flex", message.is_mine ? "justify-end" : "justify-start"),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: cn("max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow-soft", message.is_mine ? "bg-primary text-primary-foreground" : "bg-card"),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: message.body }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: cn("mt-1 text-right text-[10px]", message.is_mine ? "text-primary-foreground/70" : "text-muted-foreground"),
													children: new Date(message.created_at).toLocaleString([], {
														month: "short",
														day: "numeric",
														hour: "2-digit",
														minute: "2-digit"
													})
												})]
											})
										}, message.id)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: endRef })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: (event) => {
										event.preventDefault();
										send();
									},
									className: "flex items-center gap-2 border-t bg-card p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										"aria-label": "Message",
										placeholder: "Type a message...",
										value: draft,
										maxLength: 2e3,
										onChange: (event) => setDraft(event.target.value)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "submit",
										size: "icon",
										"aria-label": "Send",
										disabled: !draft.trim() || sendMessage.isPending,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" })
									})]
								})
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid flex-1 place-items-center p-8 text-center text-muted-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: isLoading ? "Loading conversations…" : "Accepted bookings will create a private conversation here." })
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-xs text-muted-foreground",
						children: "New-message badges refresh automatically. Live sockets and external push notifications remain a future production capability."
					})
				]
			})
		})
	});
}
//#endregion
export { Messages as component };
