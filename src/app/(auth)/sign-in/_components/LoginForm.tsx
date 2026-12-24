"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import FormField from "@/components/shared/FormField";
import GoogleButton from "@/components/shared/GoogleButton";
import PasswordInput from "@/components/shared/PasswordInput";
import { useAuth } from "@/components/providers/AuthProvider";
import { getSafeRedirectPath, getSignUpHref } from "@/lib/redirect";

type FieldErrors = Partial<Record<"email" | "password", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm({
  nextPath,
}: {
  nextPath?: string | null;
}) {
  const router = useRouter();
  const { login } = useAuth();
  const safeNext = getSafeRedirectPath(nextPath);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const nextErrors: FieldErrors = {};

    if (!email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);

    try {
      const loggedInUser = await login(email.trim(), password);
      toast.success("Logged in successfully. Welcome back!");
      const destination =
        safeNext ??
        (loggedInUser.role === "admin" ? "/dashboard/admin" : "/");
      router.replace(destination);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Login failed. Please check your credentials.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="gap-0 rounded-[2rem] bg-white py-0 ring-0 shadow-[0_36px_90px_-46px_rgba(111,53,7,0.45)]">
      <CardHeader className="gap-0 px-6 pt-6 text-center sm:px-10 sm:pt-10 xl:px-12 xl:pt-12">
        <CardTitle>
          <h1 className="text-center text-[2.25rem] font-extrabold leading-tight tracking-[-0.045em] text-[#221a15] sm:text-[2.9rem]">
            Welcome Back
          </h1>
        </CardTitle>
        <CardDescription className="mx-auto mt-3.5 max-w-[34rem] text-center text-[1.02rem] leading-[1.6] text-muted-foreground sm:text-[1.1rem]">
          Log in to your account and continue shopping, selling, or managing
          your listings.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-6 pb-6 pt-6 sm:px-10 sm:pb-10 xl:px-12 xl:pb-12">
        <form onSubmit={handleSubmit} noValidate className="grid gap-5">
          <FormField
            id="email"
            name="email"
            type="email"
            label="Email Address"
            icon={Mail}
            placeholder="Enter your email address"
            autoComplete="email"
            value={email}
            error={errors.email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((current) => ({ ...current, email: undefined }));
            }}
          />

          <PasswordInput
            id="password"
            name="password"
            label="Password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            error={errors.password}
            onChange={(event) => {
              setPassword(event.target.value);
              setErrors((current) => ({ ...current, password: undefined }));
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="rememberMe"
                name="rememberMe"
                checked={rememberMe}
                onCheckedChange={(checked) =>
                  setRememberMe(checked === true)
                }
                className="border-brand-border data-checked:border-brand-brown-dark data-checked:bg-brand-brown-dark"
              />
              <label
                htmlFor="rememberMe"
                className="cursor-pointer text-foreground/85"
              >
                Remember me
              </label>
            </div>
            <Link
              href="/forgot-password"
              className="font-semibold text-brand-brown-dark underline-offset-2 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="h-14 w-full gap-2.5 rounded-xl bg-brand-brown-dark px-6 text-[1.05rem] font-bold text-white shadow-[0_18px_32px_-18px_var(--brand-brown-dark)] hover:bg-[#5c2c06] focus-visible:border-brand-orange focus-visible:ring-brand-orange/30"
          >
            {submitting ? (
              <>
                <Spinner className="size-5" />
                Logging In...
              </>
            ) : (
              <>
                Log In
                <ArrowRight
                  aria-hidden="true"
                  className="size-5 transition-transform group-hover/button:translate-x-0.5"
                  strokeWidth={2.5}
                />
              </>
            )}
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground">
          <Separator className="flex-1 bg-brand-border" />
          Or continue with
          <Separator className="flex-1 bg-brand-border" />
        </div>

        <GoogleButton
          onClick={() =>
            toast.info(
              "Google sign-in is not configured yet. Please log in with email and password."
            )
          }
        />

        <p className="mt-6 text-center text-[0.95rem] text-foreground/80">
          New to Bechedaw.com?{" "}
          <Link
            href={getSignUpHref(safeNext)}
            className="font-bold text-brand-brown-dark underline-offset-2 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
