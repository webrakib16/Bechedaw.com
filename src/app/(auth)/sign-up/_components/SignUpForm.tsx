"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ImageIcon, Info, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { getSafeRedirectPath, getSignInHref } from "@/lib/redirect";
import PasswordRequirements from "./PasswordRequirements";
import RoleOption from "./RoleOption";

type Role = "user" | "seller";

type FormValues = {
  fullName: string;
  email: string;
  profileImage: string;
  password: string;
  confirmPassword: string;
};

type FieldErrors = Partial<Record<keyof FormValues | "terms", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const initialValues: FormValues = {
  fullName: "",
  email: "",
  profileImage: "",
  password: "",
  confirmPassword: "",
};

function isValidImageUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function SignUpForm({
  defaultRole = "user",
  nextPath,
}: {
  defaultRole?: Role;
  nextPath?: string | null;
}) {
  const router = useRouter();
  const { register } = useAuth();
  const safeNext = getSafeRedirectPath(nextPath);
  const [role, setRole] = useState<Role>(defaultRole);
  const [values, setValues] = useState<FormValues>(initialValues);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const nextErrors: FieldErrors = {};
    const { fullName, email, profileImage, password, confirmPassword } = values;

    if (!fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }

    if (!email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (profileImage.trim() && !isValidImageUrl(profileImage.trim())) {
      nextErrors.profileImage = "Please enter a valid image URL.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    } else if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      nextErrors.password =
        "Password needs at least one uppercase and one lowercase letter.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (!termsAccepted) {
      nextErrors.terms = "Please accept the Terms of Service and Privacy Policy.";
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
      await register({
        name: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        role,
        ...(values.profileImage.trim()
          ? { profileImage: values.profileImage.trim() }
          : {}),
      });

      toast.success(
        role === "seller"
          ? "Account created! Your seller account is pending admin approval."
          : "Account created successfully! Welcome to Bechedaw.com."
      );
      router.replace(safeNext ?? "/");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="gap-0 rounded-[2rem] bg-white py-0 ring-0 shadow-[0_36px_90px_-46px_rgba(111,53,7,0.45)]">
      <CardHeader className="gap-0 px-6 pt-6 sm:px-8 sm:pt-8 xl:px-10 xl:pt-10">
        <CardTitle>
          <h2 className="text-[2rem] font-extrabold leading-tight tracking-[-0.035em] text-[#221a15] sm:text-[2.35rem]">
            Create Your Account
          </h2>
        </CardTitle>
        <CardDescription className="mt-2.5 max-w-[30rem] text-[1.02rem] leading-[1.55] text-muted-foreground">
          Join our marketplace to buy, sell, and manage pre-owned goods easily.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-6 pb-6 pt-6 sm:px-8 sm:pb-8 xl:px-10 xl:pb-10">
        <form onSubmit={handleSubmit} noValidate className="grid gap-5">
          <FormField
            id="fullName"
            name="fullName"
            label="Full Name"
            icon={User}
            placeholder="Enter your full name"
            autoComplete="name"
            value={values.fullName}
            error={errors.fullName}
            onChange={(event) => updateField("fullName", event.target.value)}
          />

          <FormField
            id="email"
            name="email"
            type="email"
            label="Email Address"
            icon={Mail}
            placeholder="Enter your email address"
            autoComplete="email"
            value={values.email}
            error={errors.email}
            onChange={(event) => updateField("email", event.target.value)}
          />

          <FormField
            id="profileImage"
            name="profileImage"
            type="url"
            label="Profile Image URL"
            icon={ImageIcon}
            optional
            placeholder="https://example.com/photo.jpg"
            autoComplete="url"
            value={values.profileImage}
            error={errors.profileImage}
            onChange={(event) =>
              updateField("profileImage", event.target.value)
            }
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <PasswordInput
              id="password"
              name="password"
              label="Password"
              placeholder="Create a password"
              autoComplete="new-password"
              value={values.password}
              error={errors.password}
              onChange={(event) => updateField("password", event.target.value)}
            />

            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              label="Confirm Password"
              placeholder="Confirm your password"
              autoComplete="new-password"
              value={values.confirmPassword}
              error={errors.confirmPassword}
              onChange={(event) =>
                updateField("confirmPassword", event.target.value)
              }
            />
          </div>

          <PasswordRequirements password={values.password} />

          <div>
            <p className="mb-2.5 text-[0.95rem] font-bold text-foreground">
              Select Your Role
            </p>
            <div className="grid grid-cols-2 gap-3">
              <RoleOption
                title="Buyer"
                selected={role === "user"}
                onSelect={() => setRole("user")}
              />
              <RoleOption
                title="Seller"
                selected={role === "seller"}
                onSelect={() => setRole("seller")}
              />
            </div>

            {role === "seller" ? (
              <Alert className="mt-3 border-brand-border bg-[#fbf1e4] px-3.5 py-3 text-xs leading-relaxed text-brand-brown-dark">
                <Info aria-hidden="true" />
                <AlertDescription className="text-xs leading-relaxed text-brand-brown-dark">
                  Seller accounts are created with a pending status and can log
                  in, but cannot create listings until an admin approves the
                  account.
                </AlertDescription>
              </Alert>
            ) : null}
          </div>

          <div>
            <div className="flex items-start gap-3">
              <Checkbox
                id="terms"
                name="terms"
                checked={termsAccepted}
                onCheckedChange={(checked) => {
                  setTermsAccepted(checked === true);
                  setErrors((current) => ({ ...current, terms: undefined }));
                }}
                aria-invalid={errors.terms ? true : undefined}
                aria-describedby={errors.terms ? "terms-error" : undefined}
                className="mt-0.5 border-brand-border data-checked:border-brand-brown-dark data-checked:bg-brand-brown-dark"
              />
              <label
                htmlFor="terms"
                className="cursor-pointer text-sm leading-snug text-foreground/85"
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="font-bold text-brand-brown-dark underline-offset-2 hover:underline"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="font-bold text-brand-brown-dark underline-offset-2 hover:underline"
                >
                  Privacy Policy
                </Link>
              </label>
            </div>
            {errors.terms ? (
              <p
                id="terms-error"
                className="mt-2 text-xs font-medium text-red-600"
              >
                {errors.terms}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="mt-1 h-14 w-full gap-2.5 rounded-xl bg-brand-brown-dark px-6 text-[1.05rem] font-bold text-white shadow-[0_18px_32px_-18px_var(--brand-brown-dark)] hover:bg-[#5c2c06] focus-visible:border-brand-orange focus-visible:ring-brand-orange/30"
          >
            {submitting ? (
              <>
                <Spinner className="size-5" />
                Creating Account...
              </>
            ) : (
              <>
                Create Account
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
              "Google sign-up is not configured yet. Please register with email and password."
            )
          }
        />

        <p className="mt-6 text-center text-[0.95rem] text-foreground/80">
          Already have an account?{" "}
          <Link
            href={getSignInHref(safeNext)}
            className="font-bold text-brand-brown-dark underline-offset-2 hover:underline"
          >
            Log In
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
