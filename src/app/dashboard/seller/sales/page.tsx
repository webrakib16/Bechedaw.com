import { getMockOrders } from "@/services/dashboard.service";
import SellerSalesClient from "./_components/SellerSalesClient";

export default function SellerSalesPage() {
  const mySales = getMockOrders().filter((o) => o.sellerId === "sel-techhub");
  return <SellerSalesClient initialSales={mySales} />;
}
