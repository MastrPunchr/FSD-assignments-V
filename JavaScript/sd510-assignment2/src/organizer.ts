// The Organizer page. You do not need to change this file.
// Each form calls one function from src/part6-organizer-api.ts (Part 6).

import { getEvent, renameEvent, setCapacity, countMyBookings } from './part6-organizer-api.ts';
import { login } from './part2-auth.ts';
import { seatsText } from './part3-dom.ts';

// Runs action when form is submitted, and shows what it resolves with (or its error) in the result element.
function handle(formId: string, resultId: string, action: (values: FormData) => Promise<string>): void {
  const form = document.querySelector<HTMLFormElement>(formId);
  const result = document.querySelector<HTMLParagraphElement>(resultId);
  if (!form || !result) throw new Error(`The page has no ${formId} or ${resultId}. Did organizer.html change?`);
  form.addEventListener('submit', async submitEvent => {
    submitEvent.preventDefault();
    result.textContent = 'Working...';
    result.className = 'status';
    try {
      result.textContent = await action(new FormData(form));
    } catch (error) {
      result.textContent = error instanceof Error ? error.message : String(error);
      result.className = 'status error';
    }
  });
}

const text = (values: FormData, name: string): string => String(values.get(name) ?? '');

handle('#get-form', '#get-result', async values => {
  const event = await getEvent(text(values, 'id'));
  return `${event.title}: ${event.room}, ${event.startsAt.replace('T', ' ')}, ${seatsText(event.seatsLeft)}.`;
});

handle('#rename-form', '#rename-result', async values => {
  const event = await renameEvent(text(values, 'id'), text(values, 'title'));
  return `Renamed. The event is now called ${event.title}.`;
});

handle('#capacity-form', '#capacity-result', async values => {
  const event = await setCapacity(text(values, 'id'), Number(text(values, 'capacity')));
  return `Saved. ${event.title} has ${event.capacity} seats, ${event.seatsLeft} left.`;
});

handle('#count-form', '#count-result', async values => {
  const token = await login(text(values, 'email'), text(values, 'password'));
  const count = await countMyBookings(token);
  return `${text(values, 'email')} has ${count} booking${count === 1 ? '' : 's'}.`;
});
