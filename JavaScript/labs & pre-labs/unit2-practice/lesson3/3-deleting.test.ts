import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installFakeFetch, type Fake } from './fake-reqres.ts';
import { assertKeySent, assertMethod } from './checks.ts';
import { deleteProduct, productExists, deleteProductsInCategory } from './3-deleting.ts';

const HEADPHONES = '4c4da0e4-6cfb-41d9-9408-93b5870c38f5';
const MISSING = '00000000-0000-4000-a000-000000000000';

let fake: Fake;
beforeEach(() => { fake = installFakeFetch(); });

test('deleteProduct deletes the record and resolves with no value', async () => {
  const result = await deleteProduct(HEADPHONES);
  assert.equal(result, undefined);
  assertKeySent(fake.requests);
  assertMethod(fake.requests, 'DELETE');
  assert.ok(!fake.records().some(r => r.id === HEADPHONES), 'The record is still in the collection.');
});
test('deleteProduct rejects with the status and the server message', async () => {
  await assert.rejects(deleteProduct(MISSING), { message: 'Request failed with status 404: Record not found.' });
});
test('productExists', async () => {
  assert.equal(await productExists(HEADPHONES), true);
  assert.equal(await productExists(MISSING), false);
  assertKeySent(fake.requests);
  installFakeFetch({ offline: true });
  await assert.rejects(productExists(HEADPHONES), { message: 'fetch failed' }, 'A network failure should reject, not resolve with false.');
});
test('extra: deleteProductsInCategory', async () => {
  fake.addRecord({ name: 'USB Cable', price: 9.99, category: 'Electronics', in_stock: true });
  fake.addRecord({ name: 'Desk Lamp', price: 35, category: 'Home', in_stock: true });
  assert.equal(await deleteProductsInCategory('Electronics'), 2);
  assert.deepEqual(fake.records().map(r => r.data.name), ['Desk Lamp', 'Leather Notebook', 'Ceramic Mug']);
  assert.equal(await deleteProductsInCategory('Garden'), 0);
});
