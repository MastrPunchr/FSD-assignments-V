// Part 4: Axios with typed responses (Unit 3, Lesson 2)
// Use Axios (not fetch) in this file. Do not use any or type assertions (as).
// Check your work with:   node --test test/part4.test.ts

import axios from 'axios';
import { API_ORIGIN, API_KEY } from './config.ts';
import type { ApiResponse, Attendee, CampusEvent } from './types.ts';

// An Axios instance for the organizer API:
//  - baseURL is `${API_ORIGIN}/api`
//  - every request sends the organizer key in the x-api-key header
export const api = axios.create({
  // Add the options here.
});

// Loads one event with api: GET /events/<id>. Give api.get the response type ApiResponse<CampusEvent>,
// and resolve with the event (the data property of the body).
// An error status rejects on its own (Axios does that); do not catch it here.
export async function getEventById(id: string): Promise<CampusEvent> {
  throw new Error('Not implemented');
}

// Loads the people booked on an event with api: GET /events/<eventId>/attendees.
// Give api.get the right response type, and resolve with the array of attendees.
export async function getAttendees(eventId: string): Promise<Attendee[]> {
  throw new Error('Not implemented');
}

// Returns one line that describes error, for the page to show:
//   - The server answered with an error status (an Axios error with error.response):
//       'The server answered 404: Event not found.'   when the body has a string message
//       'The server answered 500'                      when it does not
//   - No response arrived (an Axios error without error.response):
//       'No response from the server (ERR_NETWORK)'   using error.code
//   - Any other Error:   its message
//   - Anything else that was thrown:   'Something went wrong'
export function describeError(error: unknown): string {
  throw new Error('Not implemented');
}
