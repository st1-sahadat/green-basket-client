import type { BookingApiResponse, IBooking } from "./type";
import { createTimeoutSignal } from "./fetch-timeout";

const ORDER_REQUEST_TIMEOUT_MS = 30000;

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

// Same-origin proxy that forwards requests to the Express API with the
// signed-in user's JWT attached.
const getBaseUrl = (): string => "/api/backend";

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
  const timeout = createTimeoutSignal(ORDER_REQUEST_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${getBaseUrl()}/bookings`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: timeout.signal,
    });
  } catch {
    throw new Error(
      timeout.didTimeout()
        ? "Placing your order is taking too long. Please try again."
        : "Network error. Please check your connection and try again.",
    );
  } finally {
    timeout.cleanup();
  }
  const body = await parseBody<IBooking>(res);
  if (!res.ok || !body?.data) {
    throw new Error(getErrorMessage(body, res, "Could not place the order."));
  }
  return body.data;
}

export async function initPayment(bookingId: string): Promise<PaymentInitResult> {
  const timeout = createTimeoutSignal(ORDER_REQUEST_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${getBaseUrl()}/payments/init`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId }),
      signal: timeout.signal,
    });
  } catch {
    throw new Error(
      timeout.didTimeout()
        ? "Starting the payment is taking too long. Please try again."
        : "Network error. Please check your connection and try again.",
    );
  } finally {
    timeout.cleanup();
  }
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
