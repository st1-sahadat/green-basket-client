import { BookingApiResponse, IBooking } from "./type";

// All requests go through the same-origin Next.js proxy, which attaches the
// signed-in user's JWT before forwarding to the Express API.
const getBaseUrl = (): string => "/api/backend";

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
    `${getBaseUrl()}/bookings?userId=${encodeURIComponent(userId)}`,
    { cache: "no-store", credentials: "same-origin" },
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
  const res = await fetch(`${getBaseUrl()}/bookings`, {
    method: "POST",
    credentials: "same-origin",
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
    `${getBaseUrl()}/bookings/${encodeURIComponent(bookingId)}`,
    {
      method: "PATCH",
      credentials: "same-origin",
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
    `${getBaseUrl()}/bookings/${encodeURIComponent(bookingId)}`,
    { method: "DELETE", credentials: "same-origin" },
  );
  const body = await parseBody<unknown>(res);
  if (!res.ok) throw new Error(getErrorMessage(body, res));
}

export async function clearBookings(userId: string): Promise<void> {
  const res = await fetch(
    `${getBaseUrl()}/bookings?userId=${encodeURIComponent(userId)}`,
    { method: "DELETE", credentials: "same-origin" },
  );
  const body = await parseBody<unknown>(res);
  if (!res.ok) throw new Error(getErrorMessage(body, res));
}
