import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getDashboardSession } from "@/lib/dashboard-auth";

const DashboardLayout = async ({ children }: { children: ReactNode }) => {
  const user = await getDashboardSession();

  if (!user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent("/dashboard")}`);
  }

  return (
    <DashboardShell
      user={{
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.rawRole,
      }}
    >
      {children}
    </DashboardShell>
  );
};

export default DashboardLayout;
