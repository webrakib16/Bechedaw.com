import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, User } from "lucide-react";
import StatusBadge from "@/components/shared/StatusBadge";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatPrice } from "@/lib/format";
import { getMockOrderById } from "@/services/dashboard.service";
import OrderActions from "./_components/OrderActions";

const steps = ["pending", "confirmed", "shipped", "delivered"] as const;

export default async function UserOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getMockOrderById(id);

  if (!order) notFound();

  const currentIndex = steps.indexOf(order.status as (typeof steps)[number]);

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/user/orders"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-brown-dark hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to My Orders
      </Link>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
              Order ID
            </p>
            <h1 className="mt-1 font-sans text-2xl font-extrabold text-foreground">
              {order.id}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={order.paymentStatus} />
            <StatusBadge status={order.status} />
          </div>
        </div>

        {/* Simple order timeline */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {steps.map((step, index) => {
            const done = currentIndex >= index;
            return (
              <div
                key={step}
                className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold capitalize ${
                  done
                    ? "border-brand-brown-dark bg-brand-brown-dark text-white"
                    : "border-brand-border bg-secondary/50 text-muted-foreground"
                }`}
              >
                {index + 1}. {step}
              </div>
            );
          })}
        </div>

        <Separator className="my-6 bg-brand-border/70" />

        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:w-36">
            <Image
              src={order.listingImage}
              alt={order.listingTitle}
              fill
              sizes="144px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="text-lg font-extrabold text-foreground">
              {order.listingTitle}
            </h2>
            <p className="text-xl font-extrabold text-brand-brown-dark">
              {formatPrice(order.amount)}
            </p>
            <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <User aria-hidden="true" className="size-4 text-brand-orange" />
              Seller: {order.sellerName}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-brand-orange" />
              {order.shippingAddress}
            </p>
          </div>
        </div>

        <Separator className="my-6 bg-brand-border/70" />

        <OrderActions
          orderId={order.id}
          initialStatus={order.status}
          paymentStatus={order.paymentStatus}
        />
      </div>
    </div>
  );
}
