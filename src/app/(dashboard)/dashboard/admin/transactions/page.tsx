import TransactionsTable from "@/components/dashboard/admin/TransactionsTable";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const AdminTransactionsPage = async () => {
  await requireDashboardRole("admin", "/dashboard/admin/transactions");
  return <TransactionsTable />;
};

export default AdminTransactionsPage;
