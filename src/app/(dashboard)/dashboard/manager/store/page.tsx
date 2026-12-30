import StoreProducts from "@/components/dashboard/manager/StoreProducts";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const ManagerStorePage = async () => {
  await requireDashboardRole("store-manager", "/dashboard/manager/store");
  return <StoreProducts />;
};

export default ManagerStorePage;
