import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Send } from "lucide-react";
import { toast } from "sonner";
import { ProtectedPage } from "@/components/ProtectedPage";
import { SiteLayout } from "@/components/SiteLayout";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiErrorMessage } from "@/lib/api";
import { useConversations, useMessages, useSendMessage } from "@/lib/messages";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/messages")({ component: Messages });

function Messages() {
  const { data: conversations = [], isLoading } = useConversations();
  const [activeId, setActiveId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const active = conversations.find((conversation) => conversation.booking === activeId) ?? conversations[0];
  const { data: messages = [], isLoading: messagesLoading } = useMessages(active?.booking ?? null);
  const sendMessage = useSendMessage(active?.booking ?? null);

  useEffect(() => {
    if (!activeId && conversations[0]) setActiveId(conversations[0].booking);
  }, [activeId, conversations]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, active?.booking]);

  const visibleConversations = useMemo(
    () => conversations.filter((conversation) => conversation.other_name.toLowerCase().includes(search.toLowerCase())),
    [conversations, search],
  );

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

  return (
    <ProtectedPage roles={["parent", "nanny"]}>
      <SiteLayout hideFooter>
        <div className="mx-auto max-w-6xl px-4 py-6">
          <div className="mb-4">
            <h1 className="text-2xl font-bold">Messages</h1>
            <p className="text-sm text-muted-foreground">Private conversations are available only between participants in confirmed bookings.</p>
          </div>
          <div className="grid h-[70vh] overflow-hidden rounded-3xl border shadow-soft md:grid-cols-[300px_1fr]">
            <div className="hidden flex-col border-r bg-card md:flex">
              <div className="border-b p-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input aria-label="Search chats" placeholder="Search chats" className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {visibleConversations.map((conversation) => (
                  <button
                    key={conversation.booking}
                    onClick={() => setActiveId(conversation.booking)}
                    className={cn("flex w-full items-center gap-3 border-b p-3 text-left transition-colors hover:bg-muted", active?.booking === conversation.booking && "bg-muted")}
                  >
                    <Avatar><AvatarFallback>{conversation.other_name.slice(0, 1)}</AvatarFallback></Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-medium">{conversation.other_name}</p>
                        {conversation.unread_count > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{conversation.unread_count}</span>}
                      </div>
                      <p className="truncate text-sm text-muted-foreground">{conversation.last_message?.body ?? `Booking #${conversation.booking}`}</p>
                    </div>
                  </button>
                ))}
                {!isLoading && !visibleConversations.length && <p className="p-5 text-sm text-muted-foreground">No confirmed booking conversations yet.</p>}
              </div>
            </div>

            <div className="flex flex-col bg-background">
              {active ? (
                <>
                  <div className="flex items-center gap-3 border-b bg-card p-3">
                    <Avatar><AvatarFallback>{active.other_name.slice(0, 1)}</AvatarFallback></Avatar>
                    <div>
                      <p className="font-semibold">{active.other_name}</p>
                      <p className="text-xs text-muted-foreground">Booking #{active.booking} · {active.booking_status.replace("_", " ")}</p>
                    </div>
                  </div>
                  <div className="flex-1 space-y-3 overflow-y-auto bg-gradient-soft p-4">
                    {messagesLoading && <p className="text-center text-sm text-muted-foreground">Loading conversation…</p>}
                    {!messagesLoading && !messages.length && <p className="text-center text-sm text-muted-foreground">Start this booking conversation.</p>}
                    {messages.map((message) => (
                      <div key={message.id} className={cn("flex", message.is_mine ? "justify-end" : "justify-start")}>
                        <div className={cn("max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow-soft", message.is_mine ? "bg-primary text-primary-foreground" : "bg-card")}>
                          <p>{message.body}</p>
                          <p className={cn("mt-1 text-right text-[10px]", message.is_mine ? "text-primary-foreground/70" : "text-muted-foreground")}>
                            {new Date(message.created_at).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={endRef} />
                  </div>
                  <form onSubmit={(event) => { event.preventDefault(); void send(); }} className="flex items-center gap-2 border-t bg-card p-3">
                    <Input aria-label="Message" placeholder="Type a message..." value={draft} maxLength={2000} onChange={(event) => setDraft(event.target.value)} />
                    <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim() || sendMessage.isPending}><Send className="h-4 w-4" /></Button>
                  </form>
                </>
              ) : (
                <div className="grid flex-1 place-items-center p-8 text-center text-muted-foreground">
                  <p>{isLoading ? "Loading conversations…" : "Accepted bookings will create a private conversation here."}</p>
                </div>
              )}
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">New-message badges refresh automatically. Live sockets and external push notifications remain a future production capability.</p>
        </div>
      </SiteLayout>
    </ProtectedPage>
  );
}
