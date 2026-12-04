import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { startShopServer, LOCAL_API_KEY, type ShopServer } from '../server/test-helpers.ts';
import { createApi, getProduct, createProduct, updateProduct, deleteProduct } from './1-requests.ts';

const HEADPHONES = '4c4da0e4-6cfb-41d9-9408-93b5870c38f5';
const MUG = '8b2e6f0a-3d1c-4c7e-9a5b-2f4d6e8a0c13';
const lamp = { name: 'Desk Lamp', price: 35, category: 'Home', in_stock: true };
const PATH = '/api/collections/products/records';

let server: ShopServer;
beforeEach(async () => { server = await startShopServer({ port: 0, quiet: true }); });
afterEach(async () => { await server.stop(); });

const api = () => createApi(server.url + PATH, LOCAL_API_KEY);

test('createApi sets the base URL and the x-api-key header', () => {
  const instance = api();
  assert.equal(instance.defaults.baseURL, server.url + PATH, 'Pass baseURL to axios.create.');
  assert.equal(instance.defaults.headers['x-api-key'], LOCAL_API_KEY, "Pass headers: { 'x-api-key': apiKey } to axios.create.");
});

test('getProduct resolves with the record', async () => {
  const record = await getProduct(api(), HEADPHONES);
  assert.equal(record.id, HEADPHONES);
  assert.equal(record.data.name, 'Wireless Headphones');
  assert.deepEqual(server.requests(), [`GET ${PATH}/${HEADPHONES}`]);
});

test('getProduct rejects with an AxiosError for an id that does not exist', async () => {
  await assert.rejects(getProduct(api(), 'no-such-id'), { message: 'Request failed with status code 404' });
});

test('getProduct checks the data with isProductRecord', async () => {
  const odd = await api().post('', { data: { name: 'Mystery', price: 'free' } });
  await assert.rejects(getProduct(api(), odd.data.data.id), { message: 'Unexpected response data' },
    'The record has a string price, so getProduct must throw. Check response.data.data with isProductRecord.');
});

test('createProduct sends a POST and resolves with the new record', async () => {
  const record = await createProduct(api(), lamp);
  assert.equal(typeof record.id, 'string', 'Resolve with response.data.data, the record itself.');
  assert.deepEqual(record.data, lamp);
  assert.equal(server.records().length, 4, 'The record was not saved.');
});

test('updateProduct changes only the fields it is given', async () => {
  const record = await updateProduct(api(), MUG, { price: 10 });
  assert.deepEqual(record.data, { name: 'Ceramic Mug', price: 10, category: 'Kitchen', in_stock: false },
    'The other fields must stay. Use PATCH, not PUT.');
  assert.equal(server.requests().at(-1), `PATCH ${PATH}/${MUG}`);
});

test('deleteProduct deletes the record and resolves with undefined', async () => {
  const result = await deleteProduct(api(), MUG);
  assert.equal(result, undefined);
  assert.equal(server.records().some(r => r.id === MUG), false, 'The record is still in the collection.');
});
