import CustomerOrders from "@/components/dashboard/customer/CustomerOrders";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const CustomerOrdersPage = async () => {
  await requireDashboardRole("customer", "/dashboard/customer/orders");
  return <CustomerOrders />;
};

export default CustomerOrdersPage;
