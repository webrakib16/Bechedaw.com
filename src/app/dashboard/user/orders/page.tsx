import Link from "next/link";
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
import { getMockOrders } from "@/services/dashboard.service";

export default function UserOrdersPage() {
  const myOrders = getMockOrders().filter((o) => o.buyerId === "usr-rafiq");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View order details, track delivery status, or leave a review.
        </p>
      </div>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Listing</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {myOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-bold">{order.id}</TableCell>
                <TableCell className="max-w-[200px] truncate font-medium">
                  {order.listingTitle}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {order.sellerName}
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
                <TableCell className="text-right">
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="rounded-lg border-brand-border font-bold"
                  >
                    <Link href={`/dashboard/user/orders/${order.id}`}>
                      View Details
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
