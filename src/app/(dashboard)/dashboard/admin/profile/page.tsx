import ProfilePage from "@/components/dashboard/ProfilePage";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const AdminProfilePage = async () => {
  await requireDashboardRole("admin", "/dashboard/admin/profile");
  return (
    <ProfilePage
      eyebrow="Admin · Profile"
      title="Admin Profile"
      description="View and update your administrator account details."
    />
  );
};

export default AdminProfilePage;
