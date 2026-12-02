import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installFakeFetch, type Fake } from './fake-reqres.ts';
import { assertKeySent, assertMethod, assertJsonBody } from './checks.ts';
import { updateProduct, replaceProduct, changePrice } from './2-updating.ts';

const MISSING = '00000000-0000-4000-a000-000000000000';
const lamp = { name: 'Desk Lamp', price: 35, category: 'Home', in_stock: true };

let fake: Fake;
let id: string;
beforeEach(() => { fake = installFakeFetch(); id = fake.addRecord(lamp); });

test('updateProduct sends only the changes with PATCH', async () => {
  const record = await updateProduct(id, { price: 10 });
  assertKeySent(fake.requests);
  assertMethod(fake.requests, 'PATCH');
  assert.deepEqual(assertJsonBody(fake.requests), { data: { price: 10 } }, 'Send only the changes: JSON.stringify({ data: changes }).');
  assert.deepEqual(record.data, { ...lamp, price: 10 });
});
test('updateProduct rejects with the status and the server message', async () => {
  await assert.rejects(updateProduct(MISSING, { price: 10 }), { message: 'Request failed with status 404: Record not found.' });
});
test('replaceProduct replaces every field with PUT', async () => {
  const mug = { name: 'Travel Mug', price: 15, category: 'Kitchen', in_stock: false };
  const record = await replaceProduct(id, mug);
  assertKeySent(fake.requests);
  assertMethod(fake.requests, 'PUT');
  assert.deepEqual(assertJsonBody(fake.requests), { data: mug });
  assert.deepEqual(record.data, mug);
  await assert.rejects(replaceProduct(MISSING, mug), { message: 'Request failed with status 404: Record not found.' });
});
test('extra: changePrice', async () => {
  assert.equal(await changePrice(id, 12.5), 12.5);
  assertMethod(fake.requests, 'PATCH');
  assert.deepEqual(fake.records().find(r => r.id === id)?.data, { ...lamp, price: 12.5 });
});
