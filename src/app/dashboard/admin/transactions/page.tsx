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
import { getMockPayments } from "@/services/dashboard.service";

export default function AdminTransactionsPage() {
  const payments = getMockPayments();
  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
            Manage Transactions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            All payment gateway records and unique transaction IDs.
          </p>
        </div>
        <div className="rounded-xl border border-brand-border bg-white px-4 py-2.5 text-sm">
          <span className="text-muted-foreground">Total Verified Revenue: </span>
          <span className="font-extrabold text-brand-brown-dark">
            {formatPrice(totalPaid)}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Order ID</TableHead>
              <TableHead>Buyer</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((pay) => (
              <TableRow key={pay.id}>
                <TableCell className="font-mono text-xs font-bold">
                  {pay.transactionId}
                </TableCell>
                <TableCell className="font-semibold">{pay.orderId}</TableCell>
                <TableCell>{pay.buyerName}</TableCell>
                <TableCell className="text-muted-foreground">
                  {pay.sellerName}
                </TableCell>
                <TableCell className="font-semibold">{pay.method}</TableCell>
                <TableCell className="font-bold">
                  {formatPrice(pay.amount)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={pay.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(pay.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
