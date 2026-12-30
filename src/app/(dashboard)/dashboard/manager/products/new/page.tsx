import AddProductForm from "@/components/dashboard/manager/AddProductForm";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const ManagerAddProductPage = async () => {
  await requireDashboardRole("store-manager", "/dashboard/manager/products/new");
  return <AddProductForm />;
};

export default ManagerAddProductPage;
