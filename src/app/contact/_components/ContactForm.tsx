"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }
    toast.success("Thanks for reaching out! Our team will reply soon.");
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-5 rounded-2xl border border-brand-border/80 bg-white p-6 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-bold text-foreground">
            Your Name
          </label>
          <Input
            id="contact-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rafiqul Islam"
            className="h-11 rounded-xl border-brand-border bg-white"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-sm font-bold text-foreground">
            Email Address
          </label>
          <Input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 rounded-xl border-brand-border bg-white"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-bold text-foreground">
          Subject
        </label>
        <Input
          id="contact-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="How can we help?"
          className="h-11 rounded-xl border-brand-border bg-white"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-bold text-foreground">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your message here..."
          className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-3 text-sm text-foreground placeholder:text-muted-foreground/75 focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20"
        />
      </div>

      <Button
        type="submit"
        className="h-12 w-full gap-2 rounded-xl bg-brand-brown-dark text-sm font-bold text-white hover:bg-[#5c2c06] sm:w-fit sm:px-8"
      >
        Send Message
        <Send aria-hidden="true" className="size-4" />
      </Button>
    </form>
  );
}
