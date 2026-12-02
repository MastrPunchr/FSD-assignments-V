import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installFakeFetch, type Fake } from './fake-reqres.ts';
import { assertKeySent, assertMethod, assertJsonBody } from './checks.ts';
import { getProduct, createProduct, getProductNames } from './1-creating.ts';

const HEADPHONES = '4c4da0e4-6cfb-41d9-9408-93b5870c38f5';
const MISSING = '00000000-0000-4000-a000-000000000000';
const lamp = { name: 'Desk Lamp', price: 35, category: 'Home', in_stock: true };

let fake: Fake;
beforeEach(() => { fake = installFakeFetch(); });

test('getProduct resolves with the record', async () => {
  const record = await getProduct(HEADPHONES);
  assert.equal(record.id, HEADPHONES);
  assert.equal(record.data.name, 'Wireless Headphones');
  assert.equal(record.data.price, 59.99);
  assertKeySent(fake.requests);
});
test('getProduct rejects with the status and the server message', async () => {
  await assert.rejects(getProduct(MISSING), { message: 'Request failed with status 404: Record not found.' });
});
test('createProduct sends a POST request and resolves with the new record', async () => {
  const record = await createProduct(lamp);
  assertKeySent(fake.requests);
  assertMethod(fake.requests, 'POST');
  assert.deepEqual(assertJsonBody(fake.requests), { data: lamp }, 'The body must be JSON.stringify({ data: product }).');
  assert.equal(typeof record.id, 'string');
  assert.deepEqual(record.data, lamp);
  assert.ok(fake.records().some(r => r.id === record.id), 'The record was not saved in the collection.');
});
test('extra: getProductNames', async () => {
  fake.addRecord(lamp);
  assert.deepEqual(await getProductNames(), ['Desk Lamp', 'Wireless Headphones', 'Leather Notebook', 'Ceramic Mug']);
  assertKeySent(fake.requests);
});
