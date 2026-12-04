import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type ShopServer, type SentRequest } from '../server/test-helpers.ts';
import { listProducts, createProduct, updatePrice, deleteProduct } from './shop-api.ts';

const HEADPHONES = '4c4da0e4-6cfb-41d9-9408-93b5870c38f5';
const lamp = { name: 'Desk Lamp', price: 35, category: 'Home', in_stock: true };

let server: ShopServer;
let sent: SentRequest[];
let restore: () => Promise<void>;
beforeEach(async () => { ({ server, sent, restore } = await startTestServer()); });
afterEach(async () => { await restore(); });

const hint = 'Open the page, make it send this request, and read the request in the Network tab (Headers, Payload, Response).';

test('Bug 1: listProducts loads the records', async () => {
  const records = await listProducts().catch((error: Error) => {
    assert.fail(`listProducts was rejected with "${error.message}". ${hint}`);
  });
  assert.equal(records.length, 3);
  assert.equal(records[0]?.data.name, 'Wireless Headphones');
});

test('Bug 2: createProduct saves a new record', async () => {
  const record = await createProduct(lamp).catch((error: Error) => {
    assert.fail(`createProduct was rejected with "${error.message}". ${hint}`);
  });
  assert.deepEqual(record.data, lamp);
  assert.ok(server.records().some(r => r.id === record.id), 'The record was not saved.');
});

test('Bug 3: updatePrice changes the price and keeps the other fields', async () => {
  const record = await updatePrice(HEADPHONES, 49.99);
  assert.equal(record.data.price, 49.99);
  assert.deepEqual(record.data, { name: 'Wireless Headphones', price: 49.99, category: 'Electronics', in_stock: true },
    `After the update, the record lost fields. Compare the Payload with the Response of this request, and check its method. ${hint}`);
});

test('Bug 4: deleteProduct deletes the record', async () => {
  await deleteProduct(HEADPHONES).catch((error: Error) => {
    assert.fail(`deleteProduct was rejected with "${error.message}". ${hint}`);
  });
  assert.equal(server.records().length, 2, 'The record is still in the collection.');
  assert.equal(sent.at(-1)?.method, 'DELETE');
});
