"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";

const getPageTitle = (pathname: string): string => {
  if (pathname.startsWith("/dashboard/chat")) return "Chat";
  if (pathname.startsWith("/dashboard/admin/managers")) return "Store Managers";
  if (pathname.startsWith("/dashboard/admin/transactions")) return "Transactions";
  if (pathname.startsWith("/dashboard/admin/profile")) return "Admin Profile";
  if (pathname.startsWith("/dashboard/admin")) return "Admin Overview";
  if (pathname.startsWith("/dashboard/manager/products/new")) return "Add Product";
  if (pathname.startsWith("/dashboard/manager/store")) return "My Store";
  if (pathname.startsWith("/dashboard/manager/orders")) return "Manage Orders";
  if (pathname.startsWith("/dashboard/manager/profile")) return "Manager Profile";
  if (pathname.startsWith("/dashboard/manager")) return "Store Overview";
  if (pathname.startsWith("/dashboard/customer/cart")) return "My Cart";
  if (pathname.startsWith("/dashboard/customer/orders")) return "My Orders";
  if (pathname.startsWith("/dashboard/customer/profile")) return "My Profile";
  if (pathname.startsWith("/dashboard/customer")) return "Customer Overview";
  return "Dashboard";
};

const DashboardHeader = () => {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger className="text-gray-600 hover:bg-green-50 hover:text-green-700" />
        <span className="h-5 w-px bg-green-100" aria-hidden="true" />
        <h2 className="truncate text-sm font-semibold text-gray-900 sm:text-base">
          {title}
        </h2>
      </div>
      <Link
        href="/shop"
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-green-100 bg-white px-3 text-xs font-semibold text-green-700 transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30 sm:text-sm"
      >
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">View Store</span>
        <span className="sm:hidden">Shop</span>
      </Link>
    </header>
  );
};

export default DashboardHeader;
