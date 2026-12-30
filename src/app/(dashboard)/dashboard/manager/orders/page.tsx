import ManagerOrders from "@/components/dashboard/manager/ManagerOrders";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const ManagerOrdersPage = async () => {
  await requireDashboardRole("store-manager", "/dashboard/manager/orders");
  return <ManagerOrders />;
};

export default ManagerOrdersPage;
