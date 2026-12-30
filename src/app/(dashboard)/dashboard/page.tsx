import { redirect } from "next/navigation";
import { getDashboardSession } from "@/lib/dashboard-auth";
import { dashboardPathForRole } from "@/lib/roles";

const DashboardIndexPage = async () => {
  const user = await getDashboardSession();

  if (!user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent("/dashboard")}`);
  }

  redirect(dashboardPathForRole(user.role));
};

export default DashboardIndexPage;
