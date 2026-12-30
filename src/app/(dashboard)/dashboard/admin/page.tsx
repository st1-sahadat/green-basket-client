import AdminOverview from "@/components/dashboard/admin/AdminOverview";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const AdminDashboardPage = async () => {
  const user = await requireDashboardRole("admin", "/dashboard/admin");
  return <AdminOverview userName={user.name} />;
};

export default AdminDashboardPage;
