export interface IUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string;
}
export interface IProduct {
    _id?: string;
    id?: string | number;
    name?: string;
    title?: string;
    image?: string;
    imageUrl?: string;
    price?: number | string;
    category?: string;
};