import ProfilePage from "@/components/dashboard/ProfilePage";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const ManagerProfilePage = async () => {
  await requireDashboardRole("store-manager", "/dashboard/manager/profile");
  return (
    <ProfilePage
      eyebrow="Store Manager · Profile"
      title="Manager Profile"
      description="View and update your store manager account details."
    />
  );
};

export default ManagerProfilePage;
