// Lesson 3, Exercise 4: Requests as an app user with a session token
// The functions below act for one app user. Send the session token in the
// Authorization header as 'Bearer <token>'. Do not send the API key to /app/... URLs.
// Reject with 'Request failed with status <status>: <message from the body>' if the status is not OK.
// Lesson 3, Part 5 shows every step you need.

import { API_KEY } from '../config.ts';

export type Product = {
  name: string;
  price: number;
  category: string;
  in_stock: boolean;
};

export type ProductRecord = {
  id: string;
  data: Product;
  created_at: string;
  updated_at: string;
};

const MY_PRODUCTS_URL = 'https://reqres.in/app/collections/products/records';

// Resolves with the records that belong to the app user who owns this token.
// Example: getMyProducts('not-a-real-token') rejects with 'Request failed with status 401: Session token is invalid or expired.'
export async function getMyProducts(token: string): Promise<ProductRecord[]> {
  throw new Error('Not implemented');
}

// Creates a record that belongs to the app user who owns this token, and resolves with it.
export async function createMyProduct(token: string, product: Product): Promise<ProductRecord> {
  throw new Error('Not implemented');
}

// Extra (if you finish early):
// Gets a session token for the app user with this id, as in Step 5.3. This request uses the API key.
// Resolves with the token string.
export async function getSessionToken(appUserId: string): Promise<string> {
  throw new Error('Not implemented');
}
