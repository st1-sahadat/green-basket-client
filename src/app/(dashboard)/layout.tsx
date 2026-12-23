// import React from "react";
// import { cookies, headers } from "next/headers";
// import { Separator } from "@/components/ui/separator";
// import {
//   SidebarInset,
//   SidebarProvider,
//   SidebarTrigger,
// } from "@/components/ui/sidebar";
// import { TooltipProvider } from "@/components/ui/tooltip";
// import { auth } from "@/lib/auth";
// import DashboardSidebar from "@/components/dashboard/dashboardSidebar";
// import { IUser } from "@/lib/type";
// import DashboardHeader from "@/components/dashboard/DashboardHeader";

// const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
//   const [cookieStore, session] = await Promise.all([
//     cookies(),
//     auth.api.getSession({ headers: await headers() }),
//   ]);

//   //   const jwtToken = await auth.api.getToken({ headers: await headers() });
//   //   if (!jwtToken) {
//   //     throw new Error("No token found. User must be logged in to fetch users.");
//   //   }
//   //   const token = jwtToken?.token;
//   //   console.log({token});

//   // The shadcn sidebar stores its open/collapsed state in this cookie.
//   const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

//   const user: IUser | null = session
//     ? {
//       name: session.user.name,
//       email: session.user.email,
//       image: session.user.image,
//       role: session.user.role,
//     }
//     : null;

//   return (
//     <TooltipProvider>
//       <SidebarProvider defaultOpen={defaultOpen}>
//         <DashboardSidebar  />
//         <SidebarInset>
//           <DashboardHeader />
//           <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
//         </SidebarInset>
//       </SidebarProvider>
//     </TooltipProvider>
//   );
// };

// export default DashboardLayout;




import { AppSidebar } from "@/components/dashboard/App-Sidebar"
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { auth } from "@/lib/auth";
import { IUser } from "@/lib/type";
import { cookies, headers } from "next/headers";

  const DashboardLayout = async({ children }: { children: React.ReactNode }) => {
  const [cookieStore, session] = await Promise.all([
    cookies(),
    auth.api.getSession({ headers: await headers() }),
  ]);

  const user: IUser | null = session
    ? {
      name: session.user.name,
      email: session.user.email,
      image: session.user.image,
      role: session.user.role,
    }
    : null;



  return (
    <SidebarProvider>
      <AppSidebar user = {user} />
      <main>
        <SidebarTrigger />
        <DashboardHeader />
        {children}
      </main>
    </SidebarProvider>
  )
}
export default DashboardLayout;