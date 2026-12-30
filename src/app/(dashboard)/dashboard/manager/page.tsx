import ManagerOverview from "@/components/dashboard/manager/ManagerOverview";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const ManagerDashboardPage = async () => {
  const user = await requireDashboardRole("store-manager", "/dashboard/manager");
  return <ManagerOverview userName={user.name} />;
};

export default ManagerDashboardPage;
