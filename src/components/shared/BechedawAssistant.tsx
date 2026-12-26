"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Send, X } from "lucide-react";
import { ASSISTANT_OPEN_EVENT } from "@/lib/assistant";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useAuth } from "@/components/providers/AuthProvider";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type SuggestedListing = {
  id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  category: string;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  listings?: SuggestedListing[];
};

type ChatResponse = {
  reply: string;
  suggestedListings?: SuggestedListing[];
  persisted?: boolean;
  conversationId?: string;
};

type StoredConversationMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  listings?: SuggestedListing[];
  createdAt?: string;
};

type ConversationResponse = {
  conversation: {
    id: string;
    messages: StoredConversationMessage[];
    createdAt: string;
    updatedAt: string;
  } | null;
};

const QUICK_PROMPTS = [
  "Used phone under 30,000 BDT in Dhaka",
  "How does seller approval work?",
  "How do I pay securely?",
];

function createWelcomeMessage(): ChatMessage {
  return {
    id: "welcome",
    role: "assistant",
    content:
      "Hi! I'm Bechedaw Assistant. Tell me what you're looking for (budget, condition, or city) and I'll recommend real listings or help with buying and selling.",
  };
}

function MascotAvatar({ sizeClass }: { sizeClass: string }) {
  return (
    <span
      className={`relative block shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-white/25 ${sizeClass}`}
    >
      <Image
        src="/images/ai-mascot.png"
        alt="Bechedaw AI Assistant"
        fill
        sizes="48px"
        className="object-cover object-[50%_28%] scale-[1.22] select-none"
      />
    </span>
  );
}

function AssistantChat({ userId }: { userId: string | null }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const messageCounter = useRef(0);
  const loadedUserIdRef = useRef<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createWelcomeMessage(),
  ]);

  useEffect(() => {
    function handleAssistantOpen(event: Event) {
      const detail = (event as CustomEvent<{ prompt?: string }>).detail;
      setOpen(true);
      if (detail?.prompt) setInput(detail.prompt);
    }
    window.addEventListener(ASSISTANT_OPEN_EVENT, handleAssistantOpen);
    return () =>
      window.removeEventListener(ASSISTANT_OPEN_EVENT, handleAssistantOpen);
  }, []);

  // Load this authenticated user's own private conversation when the panel
  // opens. Guests keep a local, unsaved conversation.
  useEffect(() => {
    if (!open || !userId || loadedUserIdRef.current === userId) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      setHistoryLoading(true);
      apiFetch<ConversationResponse>("/ai/conversation")
        .then((res) => {
          if (cancelled) return;
          const stored = res.data.conversation?.messages ?? [];
          setMessages([
            createWelcomeMessage(),
            ...stored.map((entry) => ({
              id: entry.id,
              role: entry.role,
              content: entry.content,
              listings: entry.listings,
            })),
          ]);
          loadedUserIdRef.current = userId;
        })
        .catch(() => {
          // Keep the welcome screen if history cannot load; chat still works.
        })
        .finally(() => {
          if (!cancelled) setHistoryLoading(false);
        });
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, userId]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    function nextMessageId(prefix: string) {
      messageCounter.current += 1;
      return `${prefix}-${messageCounter.current}`;
    }

    const userMessage: ChatMessage = {
      id: nextMessageId("user"),
      role: "user",
      content: trimmed,
    };

    const history = messages
      .filter(
        (message) =>
          message.id !== "welcome" && !message.id.startsWith("error")
      )
      .slice(-20)
      .map((message) => ({
        role: message.role,
        content: message.content,
      }));

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<ChatResponse>("/ai/chat", {
        method: "POST",
        // Authenticated users always continue their private server-stored
        // conversation; client history is only sent for guest sessions.
        body: userId ? { message: trimmed } : { message: trimmed, history },
      });

      setMessages((prev) => [
        ...prev,
        {
          id: nextMessageId("assistant"),
          role: "assistant",
          content: res.data.reply,
          listings: res.data.suggestedListings,
        },
      ]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Bechedaw Assistant is unavailable right now. Please try again later.";
      setMessages((prev) => [
        ...prev,
        {
          id: nextMessageId("error"),
          role: "assistant",
          content: message,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <>
      {open ? (
        <section
          aria-label="Bechedaw Assistant chat"
          className="fixed bottom-22 right-4 z-50 flex h-[34rem] max-h-[76vh] w-[calc(100vw-2rem)] max-w-[23.5rem] flex-col overflow-hidden rounded-[1.75rem] border border-brand-border/90 bg-white shadow-[0_30px_70px_-24px_rgba(34,24,18,0.5)] sm:right-6"
        >
          {/* Elegant Espresso Header with Mascot */}
          <header className="relative flex items-center justify-between gap-3 bg-[#221812] px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="relative">
                <MascotAvatar sizeClass="size-10 ring-2 ring-[#f29a3e]/50" />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-400 ring-2 ring-[#221812]"
                />
              </div>
              <div>
                <h2 className="text-[0.95rem] font-extrabold leading-tight tracking-[-0.015em] text-[#fff9f2]">
                  Bechedaw Assistant
                </h2>
                <p className="mt-0.5 text-[0.7rem] font-medium text-white/65">
                  Online • AI Shopping Helper
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Bechedaw Assistant"
              className="grid size-8 cursor-pointer place-items-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
            >
              <X aria-hidden="true" className="size-4" strokeWidth={2.2} />
            </button>
          </header>

          {/* Messages Area */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-gradient-to-b from-[#fdf8f2] to-[#faf2e8] p-4">
            {historyLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-xs font-medium text-muted-foreground">
                <Spinner className="size-4 text-brand-brown-dark" />
                Loading your private conversation...
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-2 ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`flex max-w-[92%] items-end gap-2 ${
                        msg.role === "user" ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      {msg.role === "assistant" ? (
                        <MascotAvatar sizeClass="size-6 mb-0.5 ring-brand-border" />
                      ) : null}

                      <div
                        className={`whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[0.86rem] leading-[1.55] shadow-[0_4px_14px_-10px_rgba(34,24,18,0.2)] ${
                          msg.role === "user"
                            ? "rounded-br-md bg-brand-brown-dark text-white"
                            : "rounded-bl-md border border-brand-border/80 bg-white text-foreground"
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>

                    {msg.listings && msg.listings.length > 0 ? (
                      <div className="grid w-full max-w-[88%] gap-2 pl-8">
                        {msg.listings.slice(0, 3).map((item) => (
                          <Link
                            key={item.id}
                            href={`/listings/${item.id}`}
                            onClick={() => setOpen(false)}
                            className="group block rounded-xl border border-brand-border/80 bg-white px-3 py-2.5 text-xs shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand-orange/70 hover:shadow-sm"
                          >
                            <p className="truncate font-bold text-foreground group-hover:text-brand-brown-dark">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[0.72rem] text-muted-foreground">
                              <span className="font-bold text-brand-brown-dark">
                                {formatPrice(item.price)}
                              </span>{" "}
                              • {item.condition} • {item.location}
                            </p>
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}

                {loading ? (
                  <div className="flex items-center gap-2 pl-8">
                    <div className="flex w-fit items-center gap-2 rounded-2xl rounded-bl-md border border-brand-border/80 bg-white px-3.5 py-2.5 text-xs font-medium text-muted-foreground shadow-xs">
                      <Spinner className="size-3.5 text-brand-brown-dark" />
                      Thinking...
                    </div>
                  </div>
                ) : null}

                {messages.length === 1 ? (
                  <div className="flex flex-wrap gap-2 pl-8 pt-0.5">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="cursor-pointer rounded-full border border-brand-border bg-white/95 px-3.5 py-1.5 text-[0.74rem] font-semibold text-brand-brown-dark shadow-[0_2px_8px_-6px_rgba(111,53,7,0.3)] transition-all hover:-translate-y-0.5 hover:border-brand-orange hover:bg-secondary"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                ) : null}
              </>
            )}
          </div>

          {/* Sleek Pill Input Footer */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-brand-border/70 bg-white p-3"
          >
            <div className="flex h-11 flex-1 items-center overflow-hidden rounded-full border border-brand-border/90 bg-[#fdfaf6] pl-4 pr-1 transition-all focus-within:border-brand-brown/50 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-orange/15">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about listings or how it works..."
                aria-label="Message Bechedaw Assistant"
                disabled={loading || historyLoading}
                className="h-full flex-1 border-0 bg-transparent px-0 pr-2 text-sm shadow-none focus-visible:border-0 focus-visible:ring-0"
              />
              <button
                type="submit"
                disabled={loading || historyLoading || !input.trim()}
                aria-label="Send message"
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-brand-brown-dark text-white transition-all hover:bg-[#5c2c06] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send aria-hidden="true" className="size-4" strokeWidth={2.2} />
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {/* Floating Ask AI Button with Mascot + 360° Circling Beam */}
      <div className="fixed bottom-5 right-4 z-50 sm:right-6">
        <div className="group relative inline-flex overflow-hidden rounded-full p-[2px] shadow-[0_16px_36px_-12px_rgba(34,24,18,0.65)] transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-12px_rgba(242,140,24,0.45)]">
          {/* Smooth 360° circling gradient beam around the button */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-140%] animate-[spin_3.2s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_210deg,#6f3507_255deg,#f28c18_310deg,#ffd18b_342deg,transparent_360deg)]"
          />

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={
              open ? "Close Bechedaw Assistant" : "Open Bechedaw Assistant"
            }
            className="relative z-10 inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full bg-[#221812] pl-1.5 pr-5 text-sm font-bold tracking-[-0.01em] text-[#fff9f2] transition-colors duration-200 hover:bg-[#2c1f18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
          >
            {open ? (
              <span className="grid size-8 place-items-center rounded-full bg-white/10">
                <X
                  aria-hidden="true"
                  className="size-4 text-[#f29a3e]"
                  strokeWidth={2.4}
                />
              </span>
            ) : (
              <MascotAvatar sizeClass="size-8 transition-transform duration-300 group-hover:scale-105" />
            )}
            <span>{open ? "Close" : "Ask AI"}</span>
          </button>
        </div>
      </div>
    </>
  );
}

/**
 * Remount the chat panel whenever the authenticated account changes so one
 * user's messages can never remain visible after switching accounts/logout.
 */
export default function BechedawAssistant() {
  const { user } = useAuth();
  return <AssistantChat key={user?.id ?? "guest"} userId={user?.id ?? null} />;
}
