import CustomerOverview from "@/components/dashboard/customer/CustomerOverview";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const CustomerDashboardPage = async () => {
  const user = await requireDashboardRole("customer", "/dashboard/customer");
  return <CustomerOverview userName={user.name} />;
};

export default CustomerDashboardPage;
