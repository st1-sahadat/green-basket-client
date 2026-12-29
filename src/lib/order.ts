import type { BookingApiResponse, IBooking } from "./type";

export interface CheckoutOrderItem {
  productId: string;
  quantity: number;
}

export interface CheckoutOrderPayload {
  userId: string;
  items: CheckoutOrderItem[];
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  area?: string;
  postalCode?: string;
  note?: string;
  paymentMethod: "sslcommerz" | "cod";
}

export interface PaymentInitResult {
  url: string;
  transactionId?: string;
  paymentId?: string;
  bookingId?: string;
  orderId?: string;
}

const getBaseUrl = (): string => {
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URI;
  if (!baseUrl) {
    throw new Error("Server API URL is not configured.");
  }
  return baseUrl.replace(/\/+$/, "");
};

const parseBody = async <T>(
  res: Response,
): Promise<BookingApiResponse<T> | null> => {
  try {
    return (await res.json()) as BookingApiResponse<T>;
  } catch {
    return null;
  }
};

const getErrorMessage = (
  body: BookingApiResponse<unknown> | null,
  res: Response,
  fallback: string,
): string =>
  body?.message?.trim() || `${fallback} (status ${res.status}).`;

export async function createOrder(
  payload: CheckoutOrderPayload,
): Promise<IBooking> {
  const res = await fetch(`${getBaseUrl()}/api/v1/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parseBody<IBooking>(res);
  if (!res.ok || !body?.data) {
    throw new Error(getErrorMessage(body, res, "Could not place the order."));
  }
  return body.data;
}

export async function initPayment(bookingId: string): Promise<PaymentInitResult> {
  const res = await fetch(`${getBaseUrl()}/api/v1/payments/init`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingId }),
  });
  const body = await parseBody<PaymentInitResult | string>(res);
  const data =
    body?.data && typeof body.data === "object" ? body.data : null;
  const url =
    data && typeof data.url === "string"
      ? data.url
      : typeof body?.url === "string"
        ? body.url
        : "";

  if (!res.ok || !url) {
    throw new Error(
      getErrorMessage(body, res, "Could not start the payment."),
    );
  }

  return {
    url,
    transactionId: data?.transactionId,
    paymentId: data?.paymentId,
    bookingId: data?.bookingId,
    orderId: data?.orderId,
  };
}
