// Lesson 2, Exercise 2: one readable message for every way a request can fail.
// Lesson 2, Part 4 shows every step you need.
// Check your work with:   npm run test:2

import axios, { type AxiosInstance } from 'axios';

// Returns one line that describes error, for the page to show:
//   - The server answered with an error status (error.response exists):
//       'The server answered 404: Record not found.'   when the body has a string message
//       'The server answered 500'                       when it does not
//   - No response arrived (an AxiosError without error.response):
//       'No response from the server (ECONNREFUSED)'   using error.code
//   - Any other Error:   its message
//   - Anything else that was thrown:   'Something went wrong'
export function describeError(error: unknown): string {
  throw new Error('Not implemented');
}

// Extra (if you finish early):
// Resolves with the name of the record with this id, or with describeError's message if the request fails.
// It never rejects. Send GET /<id> with api.
export async function productNameOrError(api: AxiosInstance, id: string): Promise<string> {
  throw new Error('Not implemented');
}
