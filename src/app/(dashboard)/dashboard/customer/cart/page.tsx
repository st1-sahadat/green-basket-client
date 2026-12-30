import CustomerCart from "@/components/dashboard/customer/CustomerCart";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const CustomerCartPage = async () => {
  await requireDashboardRole("customer", "/dashboard/customer/cart");
  return <CustomerCart />;
};

export default CustomerCartPage;
