export type DashboardRole = "admin" | "store-manager" | "customer";

/**
 * Better Auth stores the customer role as "normal-user" while some places use
 * "customer" / "manager". Normalize everything to the three dashboard roles.
 */
export const normalizeRole = (role?: string | null): DashboardRole => {
  const value = (role ?? "").trim().toLowerCase();
  if (value === "admin") return "admin";
  if (value === "store-manager" || value === "manager") return "store-manager";
  return "customer";
};

export const dashboardPathForRole = (role?: string | null): string => {
  switch (normalizeRole(role)) {
    case "admin":
      return "/dashboard/admin";
    case "store-manager":
      return "/dashboard/manager";
    default:
      return "/dashboard/customer";
  }
};

export const roleLabel = (role?: string | null): string => {
  switch (normalizeRole(role)) {
    case "admin":
      return "Admin";
    case "store-manager":
      return "Store Manager";
    default:
      return "Customer";
  }
};
