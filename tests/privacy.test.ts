import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { call, failing, json, reset, store, ttl } from './fakeRedis';
import { getRedis, rateLimit } from '../api/_shared';
import feedback from '../api/feedback';
import push from '../api/push';
import register from '../api/register';
import share from '../api/share';
import track from '../api/track';

beforeEach(reset);
const DEVICE = '11111111-2222-4333-8444-555555555555';

test('erasure removes sign-up, matching feedback and visitor id, and nobody else', async () => {
  for (const email of ['a@example.com', 'b@example.com']) {
    await call(register, { body: { email, name: email[0] } });
    await call(feedback, { body: { message: 'hello there', email } });
  }
  await call(track, { body: { deviceId: DEVICE } });
  await call(track, { body: { deviceId: 'other-device-1' } });

  const r = await call(register, { body: { action: 'delete', email: ' A@Example.com ', deviceId: DEVICE } });
  assert.equal(r.statusCode, 200);
  assert.deepEqual(json('registered_users').map((u: any) => u.email), ['b@example.com']);
  assert.deepEqual(json('feedback_items').map((f: any) => f.email), ['b@example.com']);
  for (const [k, v] of store) if (k.startsWith('visitors:')) assert.deepEqual([...v], ['other-device-1'], k);
});

test('erasure works with no email, and does not wipe anonymous feedback', async () => {
  await call(feedback, { body: { message: 'anonymous note' } });
  await call(track, { body: { deviceId: DEVICE } });
  assert.equal((await call(register, { body: { action: 'delete', email: '', deviceId: DEVICE } })).statusCode, 200);
  assert.equal(json('feedback_items').length, 1);
  assert.equal(store.get('visitors:all').size, 0);
});

test('replies never reveal whether an email is registered', async () => {
  const first = await call(register, { body: { email: 'a@example.com' } });
  const again = await call(register, { body: { email: 'a@example.com' } });
  assert.deepEqual(again.body, first.body);
  const known = await call(register, { body: { action: 'delete', email: 'a@example.com' } });
  const unknown = await call(register, { body: { action: 'delete', email: 'nobody@example.com' } });
  assert.deepEqual(known.body, unknown.body);
});

test('a stranger cannot overwrite an existing sign-up', async () => {
  await call(register, { body: { email: 'a@example.com', name: 'Real', babyName: '' } });
  await call(register, { body: { email: 'a@example.com', name: 'Fake', babyName: 'Baby' } });
  const [u] = json('registered_users');
  assert.equal(u.name, 'Real');
  assert.equal(u.babyName, 'Baby'); // blanks are still filled in
});

test('share links expire, can be switched off, and only accept real tokens', async () => {
  const body = { displayName: 'A', moodSummary: { avgMood: 3, streak: 1, trend: 'up', weekMoods: [] } };
  const { token } = (await call(share, { body })).body;
  assert.equal(ttl.get(`share_${token}`), 30 * 24 * 3600);
  const read = (t: any) => call(share, { method: 'GET', query: { token: t } });
  const ok = await read(token);
  assert.equal(ok.statusCode, 200);
  assert.equal(ok.headers['Cache-Control'], 'no-store');
  assert.equal((await read('guess')).statusCode, 400);
  assert.equal((await call(share, { body: { action: 'delete', token } })).statusCode, 200);
  assert.equal((await read(token)).statusCode, 404);
});

test('push only accepts known services, stores only what it needs, and forgets on request', async () => {
  const sub = (endpoint: string) => ({ action: 'subscribe', token: DEVICE, reminders: [], subscription: { endpoint, keys: { p256dh: 'k', auth: 'a' }, extra: 'x' } });
  assert.equal((await call(push, { body: sub('https://evil.example.com/x') })).statusCode, 400);
  assert.equal((await call(push, { body: sub('https://fcm.googleapis.com/x') })).statusCode, 200);
  assert.equal(json(`push:data:${DEVICE}`).subscription.extra, undefined);
  await call(push, { body: { action: 'unsubscribe', token: DEVICE } });
  assert.equal(store.has(`push:data:${DEVICE}`), false);
  assert.equal(store.get('push:tokens').size, 0);
});

test('the push send job cannot be triggered by outsiders', async () => {
  delete process.env.CRON_SECRET;
  assert.equal((await call(push, { method: 'GET' })).statusCode, 503);
  process.env.CRON_SECRET = 'test-cron';
  assert.equal((await call(push, { method: 'GET' })).statusCode, 401);
});

test('rate limit counters always carry an expiry, and still work when Redis is down', async () => {
  const hit = (ip: string) => rateLimit(getRedis(), ip, 't', 2);
  assert.deepEqual([await hit('9'), await hit('9'), await hit('9')], [true, true, false]);
  assert.equal(ttl.get('rl:t:9'), 60);
  // A counter left behind without an expiry by the old code heals itself.
  store.set('rl:t:8', 500);
  assert.equal(await hit('8'), false);
  assert.equal(ttl.get('rl:t:8'), 60);
  failing.on = true;
  assert.deepEqual([await hit('7'), await hit('7'), await hit('7')], [true, true, false]);
});
