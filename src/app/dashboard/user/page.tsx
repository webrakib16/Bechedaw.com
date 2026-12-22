import Link from "next/link";
import { ArrowRight, Heart, Package, Star, Wallet } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";
import {
  getMockOrders,
  getMockReviews,
  getMockUsers,
} from "@/services/dashboard.service";

export default function UserDashboardPage() {
  const user = getMockUsers().find((u) => u.id === "usr-rafiq");
  const myOrders = getMockOrders().filter((o) => o.buyerId === "usr-rafiq");
  const myReviews = getMockReviews().filter((r) => r.reviewerId === "usr-rafiq");
  const totalSpent = myOrders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
            Welcome back, {user?.name ?? "Buyer"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your orders, reviews, and wishlist in one place.
          </p>
        </div>
        <Button
          asChild
          className="h-10 rounded-xl bg-brand-brown-dark px-4 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          <Link href="/browse">Browse Listings</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={myOrders.length} icon={Package} />
        <StatCard
          label="Total Spent"
          value={formatPrice(totalSpent)}
          hint="Paid orders"
          icon={Wallet}
        />
        <StatCard
          label="Wishlist"
          value={user?.wishlist.length ?? 0}
          hint="Saved items"
          icon={Heart}
        />
        <StatCard label="Reviews Given" value={myReviews.length} icon={Star} />
      </div>

      <section className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-foreground">
            Recent Orders
          </h2>
          <Link
            href="/dashboard/user/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-brown-dark hover:underline"
          >
            View all
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Item</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {myOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-bold">
                  <Link
                    href={`/dashboard/user/orders/${order.id}`}
                    className="text-brand-brown-dark hover:underline"
                  >
                    {order.id}
                  </Link>
                </TableCell>
                <TableCell className="max-w-[220px] truncate">
                  {order.listingTitle}
                </TableCell>
                <TableCell className="font-bold">
                  {formatPrice(order.amount)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={order.paymentStatus} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={order.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(order.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <section className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-foreground">
            Recent Reviews
          </h2>
          <Link
            href="/dashboard/user/reviews"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-brown-dark hover:underline"
          >
            View all
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
        <div className="grid gap-3">
          {myReviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border border-brand-border/70 bg-background p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-foreground">{review.listingTitle}</p>
                <span className="text-xs font-bold text-brand-orange">
                  {"★".repeat(review.rating)} ({review.rating}/5)
                </span>
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {review.comment}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
