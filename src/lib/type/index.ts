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
  _id: string;
};

export interface IBookingUser extends IUser {
  _id: string;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IBooking {
  _id: string;
  productId: string;
  userId: string;
  quantity: number;
  createdAt?: string;
  updatedAt?: string;
  user?: IBookingUser;
  products?: IProduct;
}

export interface BookingApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}
