// The types the Campus Events server sends. Read this file; do not change it.

// One event, as GET /api/events and GET /api/events/<id> send it.
// seatsLeft is capacity minus the seats already booked.
export type CampusEvent = {
  id: string;        // 'evt-101'
  title: string;     // 'Intro to Git Workshop'
  room: string;      // 'B-204'
  startsAt: string;  // '2026-12-14T13:00'
  capacity: number;  // 20
  seatsLeft: number; // 18
};

// One of the signed-in user's bookings, as GET /app/bookings sends it.
export type Booking = {
  id: string;         // 'bk-7'
  eventId: string;    // 'evt-101'
  eventTitle: string; // 'Intro to Git Workshop'
  createdAt: string;  // '2026-12-08T15:04:05.000Z'
};

// What POST /app/bookings sends back in data: the new booking and the event with its new seatsLeft.
export type BookingResult = {
  booking: Booking;
  event: CampusEvent;
};

// One person booked on an event, as GET /api/events/<id>/attendees sends it.
export type Attendee = {
  userId: string; // 'u-2'
  name: string;   // 'Alex Rivera'
};

// Every successful response body has this shape. Use it with Axios: api.get<ApiResponse<CampusEvent>>(...)
export type ApiResponse<T> = {
  data: T;
};
