import ProfilePage from "@/components/dashboard/ProfilePage";
import { requireDashboardRole } from "@/lib/dashboard-auth";

const CustomerProfilePage = async () => {
  await requireDashboardRole("customer", "/dashboard/customer/profile");
  return (
    <ProfilePage
      eyebrow="Customer · Profile"
      title="My Profile"
      description="View and update your personal information."
    />
  );
};

export default CustomerProfilePage;
