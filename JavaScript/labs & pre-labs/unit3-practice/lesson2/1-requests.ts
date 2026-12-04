// Lesson 2, Exercise 1: the product functions from Unit 2 Lesson 3, written with Axios.
// Use the configured instance (api) for every request: no full URLs, and no headers in these functions.
// Do not use JSON.stringify, response.json() or response.ok: Axios does those jobs.
// Lesson 2, Parts 1 to 3 show every step you need.
// Check your work with:   npm run test:2

import axios, { type AxiosInstance } from 'axios';
import { isProductRecord, type Product, type ProductRecord } from '../src/products.ts';

// Returns an Axios instance that sends every request to baseURL with the header x-api-key: apiKey.
// Example: createApi('http://localhost:3000/api/collections/products/records', API_KEY)
export function createApi(baseURL: string, apiKey: string): AxiosInstance {
  throw new Error('Not implemented');
}

// Resolves with the record that has this id.
// If the record in the body is not a ProductRecord (check with isProductRecord), throws new Error('Unexpected response data').
export async function getProduct(api: AxiosInstance, id: string): Promise<ProductRecord> {
  throw new Error('Not implemented');
}

// Creates a record with these fields and resolves with the new record.
export async function createProduct(api: AxiosInstance, product: Product): Promise<ProductRecord> {
  throw new Error('Not implemented');
}

// Changes only the fields in changes, and resolves with the updated record.
export async function updateProduct(api: AxiosInstance, id: string, changes: Partial<Product>): Promise<ProductRecord> {
  throw new Error('Not implemented');
}

// Deletes the record. Resolves with nothing.
export async function deleteProduct(api: AxiosInstance, id: string): Promise<void> {
  throw new Error('Not implemented');
}
