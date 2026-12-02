// Lesson 3, Exercise 3: Deleting records
// Send your API key with every request. Reject with
// 'Request failed with status <status>: <message from the body>' if the status is not OK.
// Lesson 3, Part 4 shows every step you need.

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

const PRODUCTS_URL = 'https://reqres.in/api/collections/products/records';

// Sends a DELETE request for the record with this id. Resolves with no value when the record is deleted.
// A successful DELETE has an empty body: do not call response.json() when the status is OK.
export async function deleteProduct(id: string): Promise<void> {
  throw new Error('Not implemented');
}

// Resolves with true if a record with this id exists (status 200), and false if the status is 404.
// For any other status that is not OK, reject with the usual message.
export async function productExists(id: string): Promise<boolean> {
  throw new Error('Not implemented');
}

// Extra (if you finish early):
// Deletes every record whose category is 'category', and resolves with how many it deleted.
// Request ${PRODUCTS_URL}?limit=100 to get the records, then call deleteProduct for each match.
// Use for...of with await (Lesson 1, Step 8.4), not forEach.
export async function deleteProductsInCategory(category: string): Promise<number> {
  throw new Error('Not implemented');
}
