// Lesson 1 exercise: the requests the Product Manager page sends.
//
// Each of the four functions below has one bug. Do not hunt for them by reading the code.
// Use the page (npm run dev) and the Network tab, as in Part 4 of the lesson:
//   1. Make the page send the request.
//   2. Find the request in the Network tab and read its status, headers, payload and response.
//   3. Write what you found in lesson1/findings.md, then fix the line.
// Check your fixes with:   node --test lesson1/

import { API_ORIGIN, API_KEY } from '../src/config.ts';
import type { Product, ProductRecord } from '../src/products.ts';

const PRODUCTS_URL = `${API_ORIGIN}/api/collections/products/records`;

async function failIfNotOk(response: Response): Promise<void> {
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
}

// Resolves with every record in the collection.
export async function listProducts(): Promise<ProductRecord[]> {
  const response = await fetch(PRODUCTS_URL, {
    headers: { 'x-api-key': 'API_KEY' },
  });
  await failIfNotOk(response);
  const body = await response.json();
  return body.data;
}

// Creates a record with these fields and resolves with the new record.
export async function createProduct(product: Product): Promise<ProductRecord> {
  const response = await fetch(PRODUCTS_URL, {
    method: 'POST',
    headers: { 'x-api-key': API_KEY },
    body: JSON.stringify({ data: product }),
  });
  await failIfNotOk(response);
  const body = await response.json();
  return body.data;
}

// Changes the price of one record. Its other fields stay as they are.
export async function updatePrice(id: string, price: number): Promise<ProductRecord> {
  const response = await fetch(`${PRODUCTS_URL}/${id}`, {
    method: 'PUT',
    headers: { 'x-api-key': API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: { price } }),
  });
  await failIfNotOk(response);
  const body = await response.json();
  return body.data;
}

// Deletes one record.
export async function deleteProduct(id: string): Promise<void> {
  const response = await fetch(`${PRODUCTS_URL}${id}`, {
    method: 'DELETE',
    headers: { 'x-api-key': API_KEY },
  });
  await failIfNotOk(response);
}
