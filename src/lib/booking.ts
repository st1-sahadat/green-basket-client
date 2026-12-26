import { BookingApiResponse, IBooking } from "./type";

const getBaseUrl = (): string => {
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URI;
  if (!baseUrl) {
    throw new Error("Booking API URL is not configured.");
  }
  return baseUrl;
};

const parseBody = async <T>(res: Response): Promise<BookingApiResponse<T> | null> => {
  try {
    return (await res.json()) as BookingApiResponse<T>;
  } catch {
    return null;
  }
};

const getErrorMessage = (
  body: BookingApiResponse<unknown> | null,
  res: Response,
): string =>
  body?.message?.trim() ||
  `Booking request failed (status ${res.status}).`;

export async function getBookings(userId: string): Promise<IBooking[]> {
  const res = await fetch(
    `${getBaseUrl()}/api/v1/bookings?userId=${encodeURIComponent(userId)}`,
    { cache: "no-store" },
  );
  const body = await parseBody<IBooking[]>(res);
  if (!res.ok) throw new Error(getErrorMessage(body, res));
  return Array.isArray(body?.data) ? body.data : [];
}

export async function createBooking(
  userId: string,
  productId: string,
  quantity = 1,
): Promise<IBooking> {
  const res = await fetch(`${getBaseUrl()}/api/v1/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, productId, quantity }),
  });
  const body = await parseBody<IBooking>(res);
  if (!res.ok || !body?.data) throw new Error(getErrorMessage(body, res));
  return body.data;
}

export async function updateBooking(
  bookingId: string,
  quantity: number,
): Promise<IBooking> {
  const res = await fetch(
    `${getBaseUrl()}/api/v1/bookings/${encodeURIComponent(bookingId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    },
  );
  const body = await parseBody<IBooking>(res);
  if (!res.ok || !body?.data) throw new Error(getErrorMessage(body, res));
  return body.data;
}

export async function deleteBooking(bookingId: string): Promise<void> {
  const res = await fetch(
    `${getBaseUrl()}/api/v1/bookings/${encodeURIComponent(bookingId)}`,
    { method: "DELETE" },
  );
  const body = await parseBody<unknown>(res);
  if (!res.ok) throw new Error(getErrorMessage(body, res));
}

export async function clearBookings(userId: string): Promise<void> {
  const res = await fetch(
    `${getBaseUrl()}/api/v1/bookings?userId=${encodeURIComponent(userId)}`,
    { method: "DELETE" },
  );
  const body = await parseBody<unknown>(res);
  if (!res.ok) throw new Error(getErrorMessage(body, res));
}
