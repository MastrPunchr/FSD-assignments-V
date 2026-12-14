// Part 3: Showing events on the page (Unit 2, Lesson 4)
// Build elements with document.createElement and set text with textContent.
// Do not use innerHTML, outerHTML or insertAdjacentHTML in this file: titles and rooms come from the server.
// Do not use any or type assertions (as).
// Check your work with:   node --test test/part3.test.ts
//
// A status element shows one line of text. When it shows an error it has the class "error";
// otherwise it must not have that class.

import { getEvents } from './part1-fetch.ts';
import { login, bookSeat } from './part2-auth.ts';
import type { CampusEvent } from './types.ts';

// The text for a number of free seats:
//   0 -> 'Full'      1 -> '1 seat left'      18 -> '18 seats left'
export function seatsText(seatsLeft: number): string {
  throw new Error('Not implemented');
}

// Returns a new card for this event (it does not add it to the page). For evt-101 the card is:
//   <li id="event-evt-101" class="event">
//     <h3>Intro to Git Workshop</h3>
//     <p class="details">B-204 · 2026-12-14 13:00</p>     room, ' · ', then startsAt with the 'T' replaced by a space
//     <p class="seats">18 seats left</p>                   seatsText(event.seatsLeft)
//     <button class="book">Book</button>                   disabled when seatsLeft is 0
//   </li>
export function createEventCard(event: CampusEvent): HTMLLIElement {
  throw new Error('Not implemented');
}

// Replaces everything in the list with one card per event (createEventCard), in the same order.
// If events is empty, the list holds one <li class="empty">No events yet.</li> instead.
export function showEvents(list: HTMLUListElement, events: CampusEvent[]): void {
  throw new Error('Not implemented');
}

// Loads the events (getEvents from Part 1) and shows them, with the state of the request in status.
//  - Before the request: status text 'Loading events...'.
//  - Success: show the events (showEvents), status text '' and resolve with the events.
//  - getEvents rejects: empty the list, status text 'Could not load events. <error message>' with the
//    class "error", and resolve with []. If what was thrown is not an Error, use 'Unknown error' as the message.
//    Example: 'Could not load events. Request failed with status 403: This API key is not recognized.'
export async function loadEvents(list: HTMLUListElement, status: HTMLElement): Promise<CampusEvent[]> {
  throw new Error('Not implemented');
}

// Updates the card that is already on the page for this event, after its seats changed:
// its .seats text (seatsText) and whether its .book button is disabled (seatsLeft is 0).
// Change only those two elements: do not replace the card or redraw the list.
// If the page has no card for this event, do nothing.
export function updateEventCard(event: CampusEvent): void {
  throw new Error('Not implemented');
}

// Runs when the Book button on an event's card is clicked. Resolves with true if a seat was booked.
//  - token is null (nobody signed in): status 'Sign in to book a seat.' with the class "error",
//    send no request, resolve with false.
//  - Otherwise: status 'Booking...', then bookSeat (Part 2).
//    Success: updateEventCard with the event the server sent back, then set that card's .book button
//    text to 'Booked' and disable it. Status 'Booked a seat at <title>.' Resolve with true.
//    Failure: status 'Could not book <title>. <error message>' with the class "error". Resolve with false.
//    Example: 'Could not book TypeScript Study Group. Request failed with status 409: This event is full.'
export async function bookFromCard(event: CampusEvent, token: string | null, status: HTMLElement): Promise<boolean> {
  throw new Error('Not implemented');
}

// Makes the sign-in form work. Add a submit listener to form that:
//  - stops the browser from reloading the page,
//  - reads the values of the form's <input name="email"> and <input name="password">
//    (trim spaces from the email),
//  - sets status to 'Signing in...', then calls login (Part 2).
//    Success: status 'Signed in as <email>.', clear the password input, then call onLogin(token, email).
//    Failure: status 'Could not sign in. <error message>' with the class "error". Do not call onLogin.
// Find the inputs with form.querySelector<HTMLInputElement>(...). If either is missing, do nothing on submit.
export function setupLoginForm(
  form: HTMLFormElement,
  status: HTMLElement,
  onLogin: (token: string, email: string) => void,
): void {
  throw new Error('Not implemented');
}

// You may add your own helper functions here (for example, one that sets the status text and class).
