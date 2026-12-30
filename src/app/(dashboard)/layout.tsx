import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/App-Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toast";
import { getDashboardSession } from "@/lib/dashboard-auth";

const DashboardLayout = async ({ children }: { children: ReactNode }) => {
  const user = await getDashboardSession();

  if (!user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent("/dashboard")}`);
  }

  return (
    <SidebarProvider>
      <Toaster>
        <AppSidebar
          user={{
            name: user.name,
            email: user.email,
            image: user.image,
            role: user.rawRole,
          }}
        />
        <SidebarInset className="bg-[#f6faf6]">
          <DashboardHeader />
          <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </SidebarInset>
      </Toaster>
    </SidebarProvider>
  );
};

export default DashboardLayout;
