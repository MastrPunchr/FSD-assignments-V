// Lesson 2, Exercise 3: Checking the data the server sends
// Lesson 2, Part 4 shows every step you need.

import { API_KEY } from '../config.ts';

export type User = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string;
};

const BASE_URL = 'https://reqres.in/api';

// Returns true only if value is an object with all five User properties, each with the right type.
// Do not use 'as'. Check each property with 'in' and typeof.
// Examples: isUser({ id: 2, email: 'a@b.c', first_name: 'A', last_name: 'B', avatar: 'x.jpg' }) returns true.
//           isUser({ id: 2, name: 'fuchsia rose' }) returns false. isUser(null) returns false.
export function isUser(value: unknown): value is User {
  return (
        typeof value === 'object' &&
        value !== null &&
        'id' in value && typeof value.id === 'number' &&
        'email' in value && typeof value.email === 'string' &&
        'first_name' in value && typeof value.first_name === 'string' &&
        'last_name' in value && typeof value.last_name === 'string' &&
        'avatar' in value && typeof value.avatar === 'string'
    );
}

// Resolves with the user who has this id.
// Rejects with 'Request failed with status <status>' if the status is not OK.
// Rejects with 'The response did not contain a user' if body.data is not a User (use isUser).
export async function getCheckedUser(id: number): Promise<User> {
  const response = await fetch(`${BASE_URL}/users/${id}`, {
      headers: {'x-api-key': API_KEY}
    });
    if(!response.ok){
      throw new Error(`Request failed with status ${response.status}`);
    }
    const body = await response.json();
    if(!isUser(body.data)){
      throw new Error(`The response did not contain a user`);
    }
    return body.data;
}

// Extra (if you finish early):
// Resolves with the users on this page.
// Rejects with 'Request failed with status <status>' if the status is not OK.
// Rejects with 'The response did not contain a list of users' if body.data is not an array
// or if any element is not a User.
export async function getCheckedUsers(page: number): Promise<User[]> {
  const response = await fetch(`${BASE_URL}/users?page=${page}`, {
      headers: {'x-api-key': API_KEY}
    });
    if(!response.ok){
      throw new Error(`Request failed with status ${response.status}`);
    }
    const body = await response.json();
    if(!Array.isArray(body.data) || !body.data.every(isUser)){
      throw new Error(`The response did not contain a list of users`);
    }
    return body.data;
}
