import type { ReactNode } from "react";
import { AppSidebar } from "@/components/App-Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toast";
import type { IUser } from "@/lib/type";

interface DashboardShellProps {
  user: IUser | null;
  children: ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  return (
    <SidebarProvider>
      <Toaster>
        <AppSidebar user={user} />
        <SidebarInset className="bg-[#f6faf6]">
          <DashboardHeader />
          <main className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </SidebarInset>
      </Toaster>
    </SidebarProvider>
  );
}
