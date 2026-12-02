import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installFakeFetch, type Fake } from './fake-reqres.ts';
import { assertMethod, assertJsonBody } from './checks.ts';
import { getMyProducts, createMyProduct, getSessionToken } from './4-sessions.ts';

const bottle = { name: 'Water Bottle', price: 18, category: 'Kitchen', in_stock: true };

let fake: Fake;
beforeEach(() => { fake = installFakeFetch(); });

function assertBearer(token: string): void {
  for (const request of fake.requests) {
    assert.equal(request.authorization, `Bearer ${token}`, "Send the token as Authorization: `Bearer ${token}`.");
    assert.equal(request.apiKey, null, 'Do not send the API key to /app/... URLs. The session token identifies the user.');
  }
}

test('getMyProducts uses the session token and sees only that user\'s records', async () => {
  const token = fake.newSession('ana@example.com');
  assert.deepEqual(await getMyProducts(token), []);
  assertBearer(token);
});
test('getMyProducts rejects with the status and the server message', async () => {
  await assert.rejects(getMyProducts('not-a-real-token'),
    { message: 'Request failed with status 401: Session token is invalid or expired.' });
});
test('createMyProduct creates a record that belongs to the app user', async () => {
  const ana = fake.newSession('ana@example.com');
  const ben = fake.newSession('ben@example.com');
  const record = await createMyProduct(ana, bottle);
  assertMethod(fake.requests, 'POST');
  assert.deepEqual(assertJsonBody(fake.requests), { data: bottle });
  assertBearer(ana);
  assert.deepEqual(record.data, bottle);
  assert.equal((await getMyProducts(ana)).length, 1);
  assert.equal((await getMyProducts(ben)).length, 0, 'Another app user must not see this record.');
});
test('extra: getSessionToken', async () => {
  const created = await fetch('https://reqres.in/api/app-users', {
    method: 'POST', headers: { 'x-api-key': 'test-key', 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'chen@example.com' }),
  });
  const userId = (await created.json()).data.id;
  fake.requests.length = 0;
  const token = await getSessionToken(userId);
  assert.equal(typeof token, 'string');
  assert.ok(fake.requests[0].apiKey, 'This request goes to /api/..., so it needs your API key.');
  assert.deepEqual(await getMyProducts(token), []);
});
