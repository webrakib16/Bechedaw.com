"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import {
  fetchListingInquiries,
  replyProductInquiry,
  submitProductInquiry,
  type ProductInquiry,
} from "@/services/apiProvider";

export default function ListingInquiries({
  listingId,
  sellerId,
}: {
  listingId: string;
  sellerId: string;
}) {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState<ProductInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);

  const isSellerOrAdmin = user?.id === sellerId || user?.role === "admin";

  useEffect(() => {
    let active = true;
    fetchListingInquiries(listingId)
      .then((data) => {
        if (active) setInquiries(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [listingId]);

  async function handleAsk(e: FormEvent) {
    e.preventDefault();
    const trimmed = question.trim();
    setAskError(null);
    if (trimmed.length < 5) {
      setAskError("Please write at least 5 characters for your question.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitProductInquiry(listingId, trimmed);
      if (res.data) {
        setInquiries((prev) => [res.data!, ...prev]);
      }
      setQuestion("");
      toast.success("Your question has been sent to the seller.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not send question.";
      setAskError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReply(inquiryId: string) {
    const text = (replyDrafts[inquiryId] ?? "").trim();
    if (text.length < 2) {
      toast.error("Reply must be at least 2 characters.");
      return;
    }
    setReplyingId(inquiryId);
    try {
      const res = await replyProductInquiry(inquiryId, text);
      if (res.data) {
        setInquiries((prev) =>
          prev.map((item) =>
            item._id === inquiryId ? { ...item, ...res.data! } : item
          )
        );
      }
      setReplyDrafts((prev) => ({ ...prev, [inquiryId]: "" }));
      toast.success("Reply posted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not post reply."
      );
    } finally {
      setReplyingId(null);
    }
  }

  return (
    <section
      aria-labelledby="inquiries-heading"
      className="min-w-0 rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="inquiries-heading"
          className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
        >
          <MessageSquare
            aria-hidden="true"
            className="size-4 text-brand-orange"
          />
          Ask Seller / Product Inquiries
        </h2>
        {!loading && inquiries.length > 0 ? (
          <span className="rounded-full bg-secondary px-2.5 py-1 text-[0.68rem] font-bold text-brand-brown-dark">
            {inquiries.length}{" "}
            {inquiries.length === 1 ? "question" : "questions"}
          </span>
        ) : null}
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        Ask the seller about condition, included accessories, pickup times or
        anything else you want to confirm before buying.
      </p>

      {!isSellerOrAdmin ? (
        <form onSubmit={handleAsk} className="mt-4">
          <label htmlFor="listing-inquiry-question" className="sr-only">
            Ask the seller a question
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              id="listing-inquiry-question"
              type="text"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (askError) setAskError(null);
              }}
              maxLength={1000}
              placeholder="Ask about condition, accessories, pickup time, or warranty..."
              className="h-11 min-w-0 flex-1 rounded-xl border border-brand-border bg-background/50 px-3.5 text-sm outline-none focus:border-brand-orange focus-visible:ring-2 focus-visible:ring-brand-orange/20"
            />
            <Button
              type="submit"
              disabled={submitting}
              className="h-11 shrink-0 gap-1.5 rounded-xl bg-brand-brown-dark px-5 text-sm font-bold text-white hover:bg-[#5c2c06]"
            >
              <Send aria-hidden="true" className="size-4" />
              {submitting ? "Sending..." : "Ask Seller"}
            </Button>
          </div>
          {askError ? (
            <p
              role="alert"
              className="mt-2 text-xs font-semibold text-red-600"
            >
              {askError}
            </p>
          ) : null}
        </form>
      ) : null}

      <div className="mt-5" aria-live="polite">
        {loading ? (
          <div className="grid gap-3" aria-busy="true">
            <div className="h-20 animate-pulse rounded-xl bg-secondary/70" />
            <div className="h-20 animate-pulse rounded-xl bg-secondary/70" />
          </div>
        ) : inquiries.length === 0 ? (
          <p className="rounded-xl bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">
            No questions have been answered for this listing yet. Be the first
            to ask!
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-3">
            {inquiries.map((item) => (
              <li
                key={item._id}
                className="rounded-xl border border-brand-border/70 bg-background/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="font-bold text-foreground">
                    {item.buyerName}
                  </span>
                  <time dateTime={item.createdAt}>
                    {formatDate(item.createdAt)}
                  </time>
                </div>
                <p className="mt-1.5 text-sm text-foreground/90">
                  {item.question}
                </p>

                {item.reply ? (
                  <div className="mt-3 rounded-lg border border-brand-orange/25 bg-[#fff7ed] p-3">
                    <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.06em] text-brand-brown-dark">
                      Seller Reply
                      {item.repliedAt ? ` · ${formatDate(item.repliedAt)}` : ""}
                    </p>
                    <p className="mt-1 text-sm text-foreground/90">
                      {item.reply}
                    </p>
                  </div>
                ) : isSellerOrAdmin ? (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <label htmlFor={`inquiry-reply-${item._id}`} className="sr-only">
                      Reply to {item.buyerName}&apos;s question
                    </label>
                    <input
                      id={`inquiry-reply-${item._id}`}
                      type="text"
                      value={replyDrafts[item._id] ?? ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [item._id]: e.target.value,
                        }))
                      }
                      placeholder="Write your reply..."
                      className="h-9 min-w-0 flex-1 rounded-lg border border-brand-border bg-white px-3 text-sm outline-none focus:border-brand-orange"
                    />
                    <Button
                      type="button"
                      size="sm"
                      disabled={replyingId === item._id}
                      onClick={() => void handleReply(item._id)}
                      className="h-9 rounded-lg bg-brand-brown-dark px-4 text-xs font-bold text-white hover:bg-[#5c2c06]"
                    >
                      {replyingId === item._id ? "Posting..." : "Post Reply"}
                    </Button>
                  </div>
                ) : (
                  <p className="mt-2 text-xs font-medium italic text-muted-foreground">
                    Awaiting seller reply
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
