import StatusBadge from "@/components/shared/StatusBadge";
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

export default function SellerPurchasesPage() {
  const myPurchases = getMockOrders().filter((o) => o.buyerId === "sel-techhub");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          My Purchases
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Items you bought on Bechedaw.com as a buyer.
        </p>
      </div>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Item</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {myPurchases.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-bold">{order.id}</TableCell>
                <TableCell className="max-w-[220px] truncate">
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
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
