import type { IProduct } from "./type";
import type { DashboardRole } from "./roles";

export interface ProfileData {
  id: string;
  name: string;
  email: string;
  image: string;
  role: DashboardRole;
  rawRole: string;
  isActive: boolean;
}

export interface AdminStats {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
}

export interface StoreSummary {
  id: string;
  branchCode: string;
  name: string;
  district: string;
  area: string;
}

export interface StoreManagerRow {
  id: string;
  name: string;
  email: string;
  image: string;
  isActive: boolean;
  createdAt?: string;
  store: StoreSummary | null;
}

export interface BranchRow {
  id: string;
  branchCode: string;
  name: string;
  address: string;
  district: string;
  area: string;
  phone: string;
  managerId: string | null;
}

export interface TransactionRow {
  id: string;
  transactionId: string;
  bookingId: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  currency: string;
  status: string;
  provider: string;
  paymentMethod: string;
  createdAt?: string;
}

export interface ManagerStoreInfo {
  id: string;
  branchCode: string;
  name: string;
  address: string;
  district: string;
  area: string;
  phone: string;
}

export interface ManagerStats {
  totalProducts: number;
  availableProducts: number;
  lowStock: number;
  outOfStock: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
}

export interface ManagerStatsData {
  store: ManagerStoreInfo;
  stats: ManagerStats;
}

export interface ManagerProductsData {
  store: ManagerStoreInfo;
  products: IProduct[];
}

export interface ManagerOrderItem {
  name: string;
  quantity: number;
  lineTotal: number;
}

export interface ManagerOrder {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  city: string;
  storeItems: ManagerOrderItem[];
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt?: string;
}

export interface CustomerOrderItem {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CustomerOrder {
  id: string;
  orderId: string;
  storeName: string;
  items: CustomerOrderItem[];
  itemCount: number;
  totalAmount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  canCancel: boolean;
  shipping: {
    customerName: string;
    phone: string;
    address: string;
    city: string;
    area: string;
  };
  createdAt?: string;
}

export interface CustomerStatsData {
  stats: {
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
  };
  recentOrders: CustomerOrder[];
}

export const ORDER_STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "processing",
  "ready for delivery",
  "out for delivery",
  "delivered",
  "cancelled",
] as const;

export const PAYMENT_STATUS_FILTERS = [
  "all",
  "paid",
  "initiated",
  "failed",
  "cancelled",
] as const;
