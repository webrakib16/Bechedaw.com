import Link from "next/link";
import { ArrowRight, PlusCircle, ShoppingBag, Store, Truck, Wallet } from "lucide-react";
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
  getMockAdminListings,
  getMockOrders,
} from "@/services/dashboard.service";

export default function SellerDashboardPage() {
  const myListings = getMockAdminListings().filter(
    (item) => item.sellerId === "sel-techhub"
  );
  const mySales = getMockOrders().filter((o) => o.sellerId === "sel-techhub");
  const totalRevenue = mySales
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.amount, 0);
  const pendingShipments = mySales.filter(
    (o) => o.status === "confirmed" || o.status === "pending"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
              TechHub BD Dashboard
            </h1>
            <StatusBadge status="approved" label="Verified Seller" />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your listings, track sales revenue, and ship buyer orders.
          </p>
        </div>
        <Button
          asChild
          className="h-10 gap-2 rounded-xl bg-brand-brown-dark px-4 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          <Link href="/dashboard/seller/listings/create">
            <PlusCircle aria-hidden="true" className="size-4" />
            Create Listing
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="My Listings"
          value={myListings.length}
          hint="Active & approved"
          icon={Store}
        />
        <StatCard
          label="Orders Received"
          value={mySales.length}
          icon={ShoppingBag}
        />
        <StatCard
          label="Total Revenue"
          value={formatPrice(totalRevenue)}
          hint="From paid sales"
          icon={Wallet}
        />
        <StatCard
          label="Pending Shipments"
          value={pendingShipments}
          icon={Truck}
        />
      </div>

      <section className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-foreground">
            Recent Sales Orders
          </h2>
          <Link
            href="/dashboard/seller/sales"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-brown-dark hover:underline"
          >
            Manage all sales
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Buyer</TableHead>
              <TableHead>Listing</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mySales.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-bold">{order.id}</TableCell>
                <TableCell>{order.buyerName}</TableCell>
                <TableCell className="max-w-[200px] truncate">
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
    </div>
  );
}
