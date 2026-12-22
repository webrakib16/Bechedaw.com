import {
  ClipboardList,
  Package,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import SimpleBarChart from "@/components/dashboard/SimpleBarChart";
import StatCard from "@/components/dashboard/StatCard";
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
import {
  getMockAdminListings,
  getMockOrders,
  getMockPayments,
  getMockSellerApplications,
  getMockUsers,
  getMonthlyTrends,
} from "@/services/dashboard.service";

export default function AdminDashboardPage() {
  const users = getMockUsers();
  const buyers = users.filter((u) => u.role === "user");
  const sellers = users.filter((u) => u.role === "seller");
  const listings = getMockAdminListings();
  const orders = getMockOrders();
  const payments = getMockPayments();
  const pendingApps = getMockSellerApplications().filter(
    (a) => a.status === "pending"
  );
  const totalRevenue = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);
  const trends = getMonthlyTrends();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
          Platform Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor users, seller approvals, listings, orders, and marketplace revenue.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Buyers" value={buyers.length} icon={Users} />
        <StatCard
          label="Sellers"
          value={sellers.length}
          hint={`${pendingApps.length} pending apps`}
          icon={ShieldCheck}
        />
        <StatCard
          label="Listings"
          value={listings.length}
          icon={ClipboardList}
        />
        <StatCard label="Orders" value={orders.length} icon={Package} />
        <StatCard
          label="Revenue"
          value={formatPrice(totalRevenue)}
          hint="Paid transactions"
          icon={Wallet}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SimpleBarChart
          title="Monthly Listings Trend"
          subtitle="Mock stats — powered by MongoDB aggregation in Part C"
          data={trends.map((t) => ({ label: t.label, value: t.listings }))}
          barColor="bg-brand-brown-dark"
        />
        <SimpleBarChart
          title="Monthly Orders Trend"
          subtitle="Mock stats — powered by MongoDB aggregation in Part C"
          data={trends.map((t) => ({ label: t.label, value: t.orders }))}
          barColor="bg-brand-orange"
        />
      </div>

      <section className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-extrabold text-foreground">
          Pending Seller Applications
        </h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Applicant</TableHead>
              <TableHead>Business</TableHead>
              <TableHead>Document</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pendingApps.map((app) => (
              <TableRow key={app.id}>
                <TableCell className="font-bold">{app.userName}</TableCell>
                <TableCell>{app.businessName}</TableCell>
                <TableCell className="text-muted-foreground">
                  {app.nidOrDocument}
                </TableCell>
                <TableCell>
                  <StatusBadge status={app.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(app.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
