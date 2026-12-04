import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import { startShopServer, LOCAL_API_KEY, type ShopServer } from '../server/test-helpers.ts';
import { describeError, productNameOrError } from './2-errors.ts';

const PATH = '/api/collections/products/records';
let server: ShopServer;
beforeEach(async () => { server = await startShopServer({ port: 0, quiet: true }); });
afterEach(async () => { await server.stop(); });

// Sends the request and returns what it threw.
async function caught(request: () => Promise<unknown>): Promise<unknown> {
  try {
    await request();
  } catch (error) {
    return error;
  }
  throw new Error('The request was expected to fail.');
}

test('an error status with a message in the body', async () => {
  const error = await caught(() => axios.get(`${server.url}${PATH}/no-such-id`, { headers: { 'x-api-key': LOCAL_API_KEY } }));
  assert.equal(describeError(error), 'The server answered 404: Record not found.');
});

test('a 403 for a wrong key', async () => {
  const error = await caught(() => axios.get(`${server.url}${PATH}`, { headers: { 'x-api-key': 'wrong-key' } }));
  assert.equal(describeError(error), 'The server answered 403: This API key is not recognized or has been revoked.');
});

test('an error status without a message', async () => {
  const error = await caught(() => axios.delete(`${server.url}/api/categories`));
  assert.equal(describeError(error), 'The server answered 404: There is no endpoint at this path.');
  const bare = new axios.AxiosError('Request failed with status code 500', 'ERR_BAD_RESPONSE', undefined, undefined,
    { status: 500, statusText: 'Internal Server Error', data: '', headers: {}, config: { headers: new axios.AxiosHeaders() } });
  assert.equal(describeError(bare), 'The server answered 500', 'When the body has no string message, end after the status.');
});

test('no response: the server is not running', async () => {
  const url = server.url;
  await server.stop();
  const error = await caught(() => axios.get(`${url}${PATH}`));
  assert.equal(describeError(error), 'No response from the server (ECONNREFUSED)');
  server = await startShopServer({ port: 0, quiet: true });
});

test('other errors and thrown values', () => {
  assert.equal(describeError(new Error('Unexpected response data')), 'Unexpected response data');
  assert.equal(describeError('oops'), 'Something went wrong');
});

test('extra: productNameOrError', async () => {
  const api = axios.create({ baseURL: server.url + PATH, headers: { 'x-api-key': LOCAL_API_KEY } });
  assert.equal(await productNameOrError(api, '19c1ecc8-0404-4650-abbb-b130592addf1'), 'Leather Notebook');
  assert.equal(await productNameOrError(api, 'no-such-id'), 'The server answered 404: Record not found.');
});
