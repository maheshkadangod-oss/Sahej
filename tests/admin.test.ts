import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { call, reset } from './fakeRedis';
import admin from '../api/admin';

const login = (email: string, password: string) => call(admin, { body: { email, password } });

beforeEach(() => {
  reset();
  process.env.ADMIN_EMAILS = 'Owner@example.com, second@example.com';
  process.env.ADMIN_PASSWORD = 'test-password-only';
});

test('nobody can log in when ADMIN_EMAILS is missing or empty', async () => {
  for (const v of [undefined, '', ' , ']) {
    if (v === undefined) delete process.env.ADMIN_EMAILS; else process.env.ADMIN_EMAILS = v;
    for (const email of ['owner@example.com', '', ' ']) {
      reset();
      assert.equal((await login(email, 'test-password-only')).statusCode, 503);
    }
  }
});

test('a listed email with the right password gets in, others do not', async () => {
  assert.equal((await login('owner@example.com', 'test-password-only')).statusCode, 200);
  assert.equal((await login('second@example.com', 'wrong')).statusCode, 403);
  assert.equal((await login('stranger@example.com', 'test-password-only')).statusCode, 403);
  assert.equal((await login('', 'test-password-only')).statusCode, 403);
});

test('dashboard needs a token, and removing an email from the list ends its session', async () => {
  const { token } = (await login('owner@example.com', 'test-password-only')).body;
  const get = (t?: string) => call(admin, { method: 'GET', headers: t ? { authorization: `Bearer ${t}` } : {} });
  assert.equal((await get()).statusCode, 401);
  assert.equal((await get('guess')).statusCode, 401);
  assert.equal((await get(token)).statusCode, 200);
  process.env.ADMIN_EMAILS = 'second@example.com';
  assert.equal((await get(token)).statusCode, 401);
});

test('login attempts are limited', async () => {
  for (let i = 0; i < 5; i++) await login('owner@example.com', 'wrong');
  assert.equal((await login('owner@example.com', 'test-password-only')).statusCode, 429);
});
