"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import FormField from "@/components/shared/FormField";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    setSent(true);
    toast.success("Password reset link preview sent (connects to backend in Part C).");
  }

  return (
    <div className="mx-auto w-full max-w-lg py-10">
      <Card className="gap-0 rounded-[2rem] bg-white py-0 ring-0 shadow-[0_36px_90px_-46px_rgba(111,53,7,0.45)]">
        <CardHeader className="px-6 pt-8 text-center sm:px-10">
          <CardTitle>
            <h1 className="text-3xl font-extrabold tracking-[-0.04em] text-[#221a15]">
              Reset Password
            </h1>
          </CardTitle>
          <CardDescription className="mt-2 text-base text-muted-foreground">
            Enter your account email and we will send you a reset link.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-8 pt-6 sm:px-10">
          {sent ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center text-sm text-emerald-800">
              If an account exists for <strong>{email}</strong>, a reset link
              will arrive shortly.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-5">
              <FormField
                id="reset-email"
                name="email"
                type="email"
                label="Email Address"
                icon={Mail}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button
                type="submit"
                className="h-12 w-full rounded-xl bg-brand-brown-dark text-sm font-bold text-white hover:bg-[#5c2c06]"
              >
                Send Reset Link
              </Button>
            </form>
          )}
          <div className="mt-6 text-center">
            <Link
              href="/sign-in"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-brown-dark hover:underline"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Back to Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
