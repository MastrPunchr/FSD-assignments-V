// Lesson 2, Exercise 2: Handling failed requests
// Use async and await. Send your API key in the x-api-key header with every request.
// Lesson 2, Part 3 shows every step you need.

import { API_KEY } from '../config.ts';

type User = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string;
};

const BASE_URL = 'https://reqres.in/api';

// Resolves with the user who has this id.
// If the response status is not OK, rejects with an Error whose message is
// 'Request failed with status <status>'.
// Example: getUser(23) rejects with 'Request failed with status 404'.
export async function getUser(id: number): Promise<User> {
  const response = await fetch(`${BASE_URL}/users/${id}`, {
      headers: {'x-api-key': API_KEY},
  });

  if(!response.ok) {
    throw new Error(`request failed with status: ${response.status}`);
  }

  const result = await response.json();
  return result.data;
}

// Resolves with the user who has this id, or with null if the request fails for any reason:
// a status that is not OK, or a network failure.
// Use getUser and try/catch.
// Example: getUserOrNull(23) resolves with null.
export async function getUserOrNull(id: number): Promise<User | null> {
  try {
    return await getUser(id);
  }
  catch {
    return null;
  }
}

// Extra (if you finish early):
// Resolves with '<first name> <last name> (<email>)' if the request succeeds,
// or with 'Could not load user <id>: <error message>' if it fails.
// Examples: describeUser(2) resolves with 'Janet Weaver (janet.weaver@reqres.in)'.
//           describeUser(23) resolves with 'Could not load user 23: Request failed with status 404'.
export async function describeUser(id: number): Promise<string> {
  try {
    const user = await getUser(id);
    return `${user.first_name} ${user.last_name} (${user.email})`;
  }
  catch(error) {
    return `could not load user ${id}: ${(error as Error).message}`;
  }
}