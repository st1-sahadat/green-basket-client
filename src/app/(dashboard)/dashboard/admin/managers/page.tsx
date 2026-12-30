import ManagersTable from "@/components/dashboard/admin/ManagersTable";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const AdminManagersPage = async () => {
  await requireDashboardRole("admin", "/dashboard/admin/managers");
  return <ManagersTable />;
};

export default AdminManagersPage;
