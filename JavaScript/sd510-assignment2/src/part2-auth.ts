// Part 2: Sending data and signing in (Unit 2, Lesson 3)
// Use fetch (not Axios) in this file. Do not use any or type assertions (as).
// Check your work with:   node --test test/part2.test.ts
//
// /api URLs need the organizer key in the x-api-key header.
// /app URLs act for one signed-in user: send 'Authorization: Bearer <token>' and NOT the x-api-key header.
// Whenever a response is not OK, reject with the Error from errorFromResponse (Part 1).

import { API_ORIGIN, API_KEY } from './config.ts';
import { errorFromResponse, isCampusEvent } from './part1-fetch.ts';
import type { Booking, BookingResult } from './types.ts';

// Returns true only if value has every property of Booking (see types.ts), each one a string.
export function isBooking(value: unknown): value is Booking {
  throw new Error('Not implemented');
}

// Signs in: POST `${API_ORIGIN}/api/login` with the x-api-key header and the JSON body { email, password }.
// The server answers { data: { token: '...', user: {...} } }. Resolve with the token string.
// If the body has no string data.token, reject with new Error('Unexpected response from the server').
// Example: login('student@mitt.ca', 'wrong') rejects with 'Request failed with status 401: Email or password is incorrect.'
export async function login(email: string, password: string): Promise<string> {
  throw new Error('Not implemented');
}

// The signed-in user's bookings: GET `${API_ORIGIN}/app/bookings` with the token.
// The body is { data: [...] }. Resolve with only the items that pass isBooking.
// If the body has no data array, reject with new Error('Unexpected response from the server').
export async function getMyBookings(token: string): Promise<Booking[]> {
  throw new Error('Not implemented');
}

// Books a seat: POST `${API_ORIGIN}/app/bookings` with the token and the JSON body { eventId }.
// The server answers 201 with { data: { booking, event } }, where event has the new seatsLeft.
// Resolve with { booking, event }. Check both with isBooking and isCampusEvent; if either fails,
// reject with new Error('Unexpected response from the server').
// Example: booking a full event rejects with 'Request failed with status 409: This event is full.'
export async function bookSeat(token: string, eventId: string): Promise<BookingResult> {
  throw new Error('Not implemented');
}

// Cancels a booking: DELETE `${API_ORIGIN}/app/bookings/<bookingId>` with the token.
// The server answers 204 with an empty body: resolve with nothing, and do not read the body.
export async function cancelBooking(token: string, bookingId: string): Promise<void> {
  throw new Error('Not implemented');
}
