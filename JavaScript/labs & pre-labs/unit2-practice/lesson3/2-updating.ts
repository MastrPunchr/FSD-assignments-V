// Lesson 3, Exercise 2: Updating records with PATCH and PUT
// Send your API key with every request. Reject with
// 'Request failed with status <status>: <message from the body>' if the status is not OK.
// Lesson 3, Part 3 shows every step you need.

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

// Sends a PATCH request that changes only the fields in 'changes', and resolves with the updated record.
// Send only the fields in 'changes', not the whole product.
// Example: updateProduct(id, { price: 10 }) changes the price and keeps the other fields.
export async function updateProduct(id: string, changes: Partial<Product>): Promise<ProductRecord> {
  throw new Error('Not implemented');
}

// Sends a PUT request that replaces all the fields of the record, and resolves with the updated record.
export async function replaceProduct(id: string, product: Product): Promise<ProductRecord> {
  throw new Error('Not implemented');
}

// Extra (if you finish early):
// Changes only the price of the record, using updateProduct, and resolves with the new price.
// Example: changePrice(id, 10) resolves with 10.
export async function changePrice(id: string, price: number): Promise<number> {
  throw new Error('Not implemented');
}
