"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBasket,
  ShoppingCart,
  X,
} from "lucide-react";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { authClient } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/roles";
import { useCart } from "@/context/CartContext";

const publicLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
];

const authLinks = [
  { name: "Login", href: "/sign-in" },
  { name: "Register", href: "/sign-up" },
];

const getDashboardHref = (role?: string | null) => dashboardPathForRole(role);

const isActivePath = (pathname: string, href: string) => {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
};

const getInitials = (name?: string | null, email?: string | null) => {
  const source = name?.trim() || email?.trim() || "";
  if (!source) return "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { totalItems } = useCart();
  const user = session?.user;
  const canUseCart = Boolean(user && user.role === "normal-user");
  const cartCountLabel = totalItems > 99 ? "99+" : String(totalItems);
  const cartAriaLabel = `Cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}`;

  const dashboardHref = getDashboardHref(user?.role);
  const navLinks = user
    ? [...publicLinks, { name: "Dashboard", href: dashboardHref }]
    : publicLinks;
  const dashboardActive = isActivePath(pathname, dashboardHref);

  useEffect(() => {
    if (!dropdownOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDropdownOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await authClient.signOut();
    } catch {
      // Ignore sign-out errors; the refresh below reflects the real session.
    } finally {
      setLoggingOut(false);
      setDropdownOpen(false);
      setIsOpen(false);
      router.push("/");
      router.refresh();
    }
  };

  const displayName = user?.name?.trim() || user?.email || "Account";

  return (
    <nav className="sticky top-0 z-50 w-full bg-white shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between ">
        {/* Logo */}
        <Link
          href="/"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-600 text-white">
            <ShoppingBasket size={20} />
          </span>
          <span className="text-lg font-bold text-green-600">GreenBasket</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const isActive = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`text-sm font-medium transition-colors hover:text-green-600 ${
                  isActive ? "text-green-600" : "text-gray-700"
                }`}
              >
                {link.name}
              </Link>
            );
          })}

          {canUseCart && (
            <Link
              href="/cart"
              aria-label={cartAriaLabel}
              aria-current={pathname === "/cart" ? "page" : undefined}
              className={`relative inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-green-50 hover:text-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30 ${
                pathname === "/cart" ? "text-green-600" : "text-gray-700"
              }`}
            >
              <ShoppingCart size={20} aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                  {cartCountLabel}
                </span>
              )}
            </Link>
          )}

          {isPending ? (
            <div className="flex items-center gap-3" aria-hidden="true">
              <span className="h-5 w-14 animate-pulse rounded bg-gray-100" />
              <span className="h-9 w-24 animate-pulse rounded-lg bg-gray-100" />
            </div>
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                aria-controls="profile-menu"
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
              >
                <Avatar size="default">
                  <AvatarImage src={user.image ?? ""} alt={displayName} />
                  <AvatarFallback className="bg-green-100 text-green-700">
                    {getInitials(user.name, user.email)}
                  </AvatarFallback>
                  <AvatarBadge className="bg-green-600 dark:bg-green-800" />
                </Avatar>
                <span className="max-w-32 truncate">{displayName}</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  id="profile-menu"
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-xl border border-gray-100 bg-white p-2 shadow-lg"
                >
                  <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
                    <Avatar size="lg">
                      <AvatarImage src={user.image ?? ""} alt={displayName} />
                      <AvatarFallback className="bg-green-100 text-green-700">
                        {getInitials(user.name, user.email)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {displayName}
                      </p>
                      {user.email && (
                        <p className="truncate text-xs text-gray-500">
                          {user.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="my-1 h-px bg-gray-100" />

                  <Link
                    href={dashboardHref}
                    role="menuitem"
                    onClick={() => setDropdownOpen(false)}
                    aria-current={dashboardActive ? "page" : undefined}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-green-50 hover:text-green-700 ${
                      dashboardActive
                        ? "bg-green-50 text-green-700"
                        : "text-gray-700"
                    }`}
                  >
                    <LayoutDashboard size={16} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                  >
                    <LogOut size={16} />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                aria-current={pathname === "/sign-in" ? "page" : undefined}
                className={`text-sm font-medium transition-colors hover:text-green-600 ${
                  pathname === "/sign-in" ? "text-green-600" : "text-gray-700"
                }`}
              >
                Login
              </Link>
              <Link
                href="/sign-up"
                aria-current={pathname === "/sign-up" ? "page" : undefined}
                className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700 ${
                  pathname === "/sign-up" ? "bg-green-700" : "bg-green-600"
                }`}
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-1 md:hidden">
          {canUseCart && (
            <Link
              href="/cart"
              aria-label={cartAriaLabel}
              aria-current={pathname === "/cart" ? "page" : undefined}
              className={`relative inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-green-50 hover:text-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30 ${
                pathname === "/cart" ? "text-green-600" : "text-gray-700"
              }`}
            >
              <ShoppingCart size={21} aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                  {cartCountLabel}
                </span>
              )}
            </Link>
          )}

          {isPending ? (
            <span
              className="h-9 w-9 animate-pulse rounded-lg bg-gray-100"
              aria-hidden="true"
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-gray-700 hover:text-green-600"
              aria-label="Toggle menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile links */}
      {isOpen && !isPending && (
        <div className="border-t border-gray-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => {
              const isActive = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`text-sm font-medium transition-colors hover:text-green-600 ${
                    isActive ? "text-green-600" : "text-gray-700"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            {user ? (
              <>
                <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
                  <Avatar size="default">
                    <AvatarImage src={user.image ?? ""} alt={displayName} />
                    <AvatarFallback className="bg-green-100 text-green-700">
                      {getInitials(user.name, user.email)}
                    </AvatarFallback>
                    <AvatarBadge className="bg-green-600 dark:bg-green-800" />
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {displayName}
                    </p>
                    {user.email && (
                      <p className="truncate text-xs text-gray-500">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>
                <Link
                  href={dashboardHref}
                  onClick={() => setIsOpen(false)}
                  aria-current={dashboardActive ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-green-50 hover:text-green-700 ${
                    dashboardActive
                      ? "bg-green-50 text-green-700"
                      : "text-gray-700"
                  }`}
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                >
                  <LogOut size={16} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              authLinks.map((link) => {
                const isActive = pathname === link.href;
                if (link.href === "/sign-up") {
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`rounded-lg px-4 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-green-700 ${
                        isActive ? "bg-green-700" : "bg-green-600"
                      }`}
                    >
                      {link.name}
                    </Link>
                  );
                }
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`text-sm font-medium transition-colors hover:text-green-600 ${
                      isActive ? "text-green-600" : "text-gray-700"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
