// The Campus Events page. You do not need to change this file.
// It calls your functions from Parts 1 to 4. Each part you finish makes more of the page work.

import { loadEvents, bookFromCard, setupLoginForm, updateEventCard } from './part3-dom.ts';
import { getMyBookings, cancelBooking } from './part2-auth.ts';
import { getEventById, getAttendees, describeError } from './part4-axios.ts';
import type { CampusEvent } from './types.ts';

function element<T extends HTMLElement>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`The page has no ${selector}. Did index.html change?`);
  return found;
}

const loginForm = element<HTMLFormElement>('#login-form');
const loginStatus = element<HTMLParagraphElement>('#login-status');
const status = element<HTMLParagraphElement>('#status');
const eventList = element<HTMLUListElement>('#events');
const bookingsStatus = element<HTMLParagraphElement>('#bookings-status');
const bookingList = element<HTMLUListElement>('#bookings');
const details = element<HTMLDivElement>('#details');

let token: string | null = null;
let events: CampusEvent[] = [];

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// ---------- Events (Parts 1 and 3) ----------
async function showAllEvents(): Promise<void> {
  try {
    events = await loadEvents(eventList, status);
  } catch (error) {
    status.textContent = `Part 3 is not working yet: ${messageOf(error)}`;
    status.className = 'status error';
    return;
  }
  // Each card gets a Details button (Part 4).
  for (const event of events) {
    const card = document.querySelector(`#event-${event.id}`);
    const button = document.createElement('button');
    button.className = 'show-details';
    button.textContent = 'Details';
    card?.append(button);
  }
}

eventList.addEventListener('click', async clickEvent => {
  const target = clickEvent.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const card = target.closest('li');
  const event = events.find(e => card?.id === `event-${e.id}`);
  if (!event) return;
  if (target.classList.contains('book')) {
    try {
      const booked = await bookFromCard(event, token, status);
      if (booked) await showMyBookings();
    } catch (error) {
      status.textContent = `Part 3 is not working yet: ${messageOf(error)}`;
      status.className = 'status error';
    }
  } else if (target.classList.contains('show-details')) {
    await showDetails(event.id);
  }
});

// ---------- Event details (Part 4, Axios) ----------
async function showDetails(eventId: string): Promise<void> {
  details.replaceChildren(paragraph('Loading...'));
  try {
    const [event, attendees] = [await getEventById(eventId), await getAttendees(eventId)];
    const heading = document.createElement('h3');
    heading.textContent = event.title;
    const names = attendees.length === 0 ? 'nobody yet' : attendees.map(a => a.name).join(', ');
    details.replaceChildren(
      heading,
      paragraph(`${event.room}, ${event.startsAt.replace('T', ' ')}`),
      paragraph(`${event.capacity} seats, ${event.seatsLeft} left. Booked: ${names}.`),
    );
  } catch (error) {
    details.replaceChildren(paragraph(`Could not load the details. ${describeErrorSafely(error)}`, true));
  }
}

function describeErrorSafely(error: unknown): string {
  try {
    return describeError(error);
  } catch {
    return messageOf(error);
  }
}

function paragraph(text: string, isError = false): HTMLParagraphElement {
  const p = document.createElement('p');
  p.textContent = text;
  if (isError) p.className = 'status error';
  return p;
}

// ---------- My bookings (Part 2) ----------
async function showMyBookings(): Promise<void> {
  if (token === null) return;
  const currentToken = token;
  try {
    const bookings = await getMyBookings(currentToken);
    bookingList.replaceChildren();
    bookingsStatus.textContent = bookings.length === 0 ? 'You have no bookings yet.' : '';
    bookingsStatus.className = 'status';
    for (const booking of bookings) {
      const item = document.createElement('li');
      item.textContent = booking.eventTitle;
      const cancel = document.createElement('button');
      cancel.textContent = 'Cancel';
      cancel.addEventListener('click', async () => {
        try {
          await cancelBooking(currentToken, booking.id);
          item.remove();
          bookingsStatus.textContent = `Cancelled your seat at ${booking.eventTitle}.`;
          bookingsStatus.className = 'status';
          const card = document.querySelector<HTMLButtonElement>(`#event-${booking.eventId} .book`);
          if (card) card.textContent = 'Book';
          updateEventCard(await getEventById(booking.eventId));
        } catch (error) {
          bookingsStatus.textContent = `Could not cancel. ${messageOf(error)}`;
          bookingsStatus.className = 'status error';
        }
      });
      item.append(cancel);
      bookingList.append(item);
      const book = document.querySelector<HTMLButtonElement>(`#event-${booking.eventId} .book`);
      if (book) {
        book.textContent = 'Booked';
        book.disabled = true;
      }
    }
  } catch (error) {
    bookingsStatus.textContent = `Could not load your bookings. ${messageOf(error)}`;
    bookingsStatus.className = 'status error';
  }
}

// ---------- Sign in (Parts 2 and 3) ----------
try {
  setupLoginForm(loginForm, loginStatus, async (newToken, email) => {
    token = newToken;
    bookingsStatus.textContent = `Loading bookings for ${email}...`;
    await showMyBookings();
  });
} catch (error) {
  loginStatus.textContent = `Part 3 is not working yet: ${messageOf(error)}`;
  loginStatus.className = 'status error';
}

await showAllEvents();
