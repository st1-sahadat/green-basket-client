"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShoppingBasket } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "@/components/ui/sidebar";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { authClient } from "@/lib/auth-client";
import type { IUser } from "@/lib/type";

const getInitials = (name?: string | null, email?: string | null) => {
  const source = name?.trim() || email?.trim() || "";
  if (!source) return "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export function AppSidebar({ user }: { user: IUser | null }) {
  const [loggingOut, setLoggingOut] = useState(false);
  const router = useRouter();

  const displayName = user?.name?.trim() || user?.email?.trim() || "Guest";
  const email = user?.email?.trim() || "Not signed in";
  const role = user?.role?.trim() || "customer";

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await authClient.signOut();
    } catch {
      // Ignore sign-out errors; the refresh below reflects the real session.
    } finally {
      setLoggingOut(false);
      router.push("/");
      router.refresh();
    }
  };

  return (
    <Sidebar className="border-r border-green-100 **:data-[slot=sidebar-inner]:bg-white">
      <SidebarHeader className="border-b border-green-100 bg-white p-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30 focus-visible:ring-offset-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-600 text-white">
            <ShoppingBasket size={20} aria-hidden="true" />
          </span>
          <span className="text-lg font-bold text-green-700">GreenBasket</span>
        </Link>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-gray-500">Dashboard</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-600/10">
            <span
              className="h-1.5 w-1.5 rounded-full bg-green-500"
              aria-hidden="true"
            />
            <span className="capitalize">{role}</span>
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent className="bg-white">
        <SidebarGroup />
      </SidebarContent>

      <SidebarFooter className="border-t border-green-100 bg-white p-4">
        <div className="flex items-center gap-3 rounded-xl border border-green-100 bg-green-50/60 p-3">
          <Avatar size="default">
            {user?.image && <AvatarImage src={user.image} alt={displayName} />}
            <AvatarFallback className="bg-green-100 text-green-700">
              {getInitials(user?.name, user?.email)}
            </AvatarFallback>
            <AvatarBadge className="bg-green-600 dark:bg-green-800" />
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">
              {displayName}
            </p>
            <p className="truncate text-xs text-gray-500">{email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut size={16} aria-hidden="true" />
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
