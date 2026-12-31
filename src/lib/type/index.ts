export interface IUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string;
}
export interface IProduct {
  availability: string;
  brand: string;
  category: string;
  currency: string;
  description: string;
  discountPercent: number;
  discountPrice: number;
  image: string;
  inStock?: boolean;
  isFeatured?: boolean;
  name: string;
  price: number;
  rating?: number;
  sku?: string;
  slug?: string;
  stock?: number;
  storeCode?: string;
  storeName?: string;
  subCategory?: string;
  tags: string[];
  totalReviews: number;
  unit?: string;
  unitValue?: number;
  createdAt?: string;
  updatedAt?: string;
  _id: string;
}

export interface IBookingUser extends IUser {
  _id: string;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IBookingItem {
  productId: string;
  name?: string;
  image?: string;
  slug?: string;
  storeName?: string;
  unitPrice?: number;
  quantity: number;
  lineTotal?: number;
  product?: IProduct;
}

export interface IBookingPayment {
  provider?: string;
  transactionId?: string;
  validationId?: string;
  status?: string;
  amount?: number;
  currency?: string;
  bankTransactionId?: string;
  cardType?: string;
  paidAt?: string;
  paymentId?: string;
}

export interface IBooking {
  _id: string;
  orderId?: string;
  productId?: string;
  userId: string;
  quantity?: number;
  items?: IBookingItem[];
  customerName?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  area?: string;
  postalCode?: string;
  note?: string;
  paymentMethod?: string;
  paymentStatus?: "pending" | "paid" | "failed" | "cancelled";
  orderStatus?: string;
  totalAmount?: number;
  currency?: string;
  payment?: IBookingPayment;
  createdAt?: string;
  updatedAt?: string;
  user?: IBookingUser;
  products?: IProduct;
}

export interface BookingApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
  url?: string;
}
