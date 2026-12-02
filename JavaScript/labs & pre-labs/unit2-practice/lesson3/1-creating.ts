// Lesson 3, Exercise 1: Reading and creating records
// Use async and await. Send your API key in the x-api-key header with every request.
// If the status is not OK, read the error body and reject with
// 'Request failed with status <status>: <message from the body>', as in Step 2.7.
// Lesson 3, Parts 1 and 2 show every step you need.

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

// Resolves with the record that has this id.
// Example: getProduct('<an id that does not exist>') rejects with 'Request failed with status 404: Record not found.'
export async function getProduct(id: string): Promise<ProductRecord> {
  throw new Error('Not implemented');
}

// Sends a POST request that creates a record with these fields, and resolves with the new record.
// Remember Content-Type: application/json, JSON.stringify, and the { data: ... } wrapper.
export async function createProduct(product: Product): Promise<ProductRecord> {
  throw new Error('Not implemented');
}

// Extra (if you finish early):
// Resolves with the names of the records in the collection, in the order the server sends them.
// Request ${PRODUCTS_URL}?limit=100 so that one page holds every record.
export async function getProductNames(): Promise<string[]> {
  throw new Error('Not implemented');
}
