"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ApiError, apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AuthProvider";
import { getDashboardOrdersHref, getSignInHref } from "@/lib/redirect";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { formatPrice } from "@/lib/format";

type CheckoutFormProps = {
  listingId: string;
  listingTitle: string;
  price: number;
};

export default function CheckoutForm({
  listingId,
  listingTitle,
  price,
}: CheckoutFormProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Bangladesh");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const shippingAddress = {
      name: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      state: stateName.trim(),
      postalCode: postalCode.trim(),
      country: country.trim(),
    };

    if (
      shippingAddress.name.length < 2 ||
      shippingAddress.phone.length < 10 ||
      shippingAddress.address.length < 5 ||
      shippingAddress.city.length < 2 ||
      shippingAddress.state.length < 2 ||
      shippingAddress.postalCode.length < 3 ||
      shippingAddress.country.length < 2
    ) {
      toast.error("Please complete all shipping details.");
      return;
    }

    if (!user) {
      toast.error("Please log in before placing an order.");
      router.replace(getSignInHref(`/checkout/${listingId}`));
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await apiFetch<{ _id?: string; id?: string }>("/orders", {
        method: "POST",
        body: {
          listingId,
          shippingAddress,
        },
      });
      const orderId = orderRes.data._id ?? orderRes.data.id;

      if (orderId) {
        const payRes = await apiFetch<{ url?: string }>(
          "/payments/checkout-session",
          {
            method: "POST",
            body: { orderId },
          }
        );
        if (payRes.data.url) {
          window.location.href = payRes.data.url;
          return;
        }
      }

      toast.success(`Order placed for "${listingTitle}". Redirecting to your orders...`);
      router.push(getDashboardOrdersHref(user.role));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        toast.error("Your session expired. Please log in again.");
        router.replace(getSignInHref(`/checkout/${listingId}`));
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : "Could not start Stripe checkout. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="rounded-2xl border border-brand-border/80 bg-white py-0 ring-0 shadow-none">
      <CardHeader className="px-6 pt-6 sm:px-8 sm:pt-8">
        <CardTitle className="text-xl font-extrabold tracking-[-0.02em] text-foreground">
          Shipping Details
        </CardTitle>
      </CardHeader>

      <CardContent className="px-6 pb-6 sm:px-8 sm:pb-8">
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="co-name"
                className="mb-1.5 block text-sm font-bold text-foreground"
              >
                Full Name
              </label>
              <Input
                id="co-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Receiver's full name"
                className="h-11 rounded-xl border-brand-border bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="co-phone"
                className="mb-1.5 block text-sm font-bold text-foreground"
              >
                Phone Number
              </label>
              <Input
                id="co-phone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17XX-XXXXXX"
                className="h-11 rounded-xl border-brand-border bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="co-address"
              className="mb-1.5 block text-sm font-bold text-foreground"
            >
              Delivery Address
            </label>
            <textarea
              id="co-address"
              rows={3}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, road, area, city..."
              className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-3 text-sm text-foreground focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="co-city"
                className="mb-1.5 block text-sm font-bold text-foreground"
              >
                City
              </label>
              <Input
                id="co-city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Dhaka"
                className="h-11 rounded-xl border-brand-border bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="co-state"
                className="mb-1.5 block text-sm font-bold text-foreground"
              >
                State / Division
              </label>
              <Input
                id="co-state"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Dhaka"
                className="h-11 rounded-xl border-brand-border bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="co-postal"
                className="mb-1.5 block text-sm font-bold text-foreground"
              >
                Postal Code
              </label>
              <Input
                id="co-postal"
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="1207"
                className="h-11 rounded-xl border-brand-border bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="co-country"
                className="mb-1.5 block text-sm font-bold text-foreground"
              >
                Country
              </label>
              <Input
                id="co-country"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Bangladesh"
                className="h-11 rounded-xl border-brand-border bg-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-brown-dark/25 bg-secondary/70 px-4 py-3.5">
            <div className="flex items-center gap-2.5 text-sm font-bold text-brand-brown-dark">
              <CreditCard aria-hidden="true" className="size-4" />
              Stripe Checkout
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[0.7rem] font-bold text-brand-brown">
              Card / Secure Pay
            </span>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="mt-2 h-13 w-full gap-2 rounded-xl bg-brand-brown-dark text-base font-bold text-white hover:bg-[#5c2c06]"
          >
            {submitting ? (
              <>
                <Spinner className="size-4" />
                Redirecting to Stripe...
              </>
            ) : (
              <>
                <LockKeyhole aria-hidden="true" className="size-4" />
                Pay {formatPrice(price)} with Stripe
              </>
            )}
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-4 text-brand-orange" />
            Final amount is always verified server-side before charging.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
