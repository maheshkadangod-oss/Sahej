import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { reset, ttl } from './fakeRedis';
import { boundAiRequest, getRedis, withinDailyAiLimit } from '../api/_shared';

beforeEach(reset);
const msg = (role: string, text: string) => ({ role, parts: [{ text }] });

test('unusable bodies are refused', () => {
  for (const b of [null, {}, { contents: 'x' }, { contents: [] }, { contents: [msg('model', 'only a reply')] }, { contents: [{ parts: 5 }] }]) {
    assert.equal(boundAiRequest(b), null);
  }
});

test('a normal chat passes through unchanged', () => {
  const contents = [msg('user', 'hi'), msg('model', 'hello'), msg('user', 'tired')];
  assert.deepEqual(boundAiRequest({ contents, systemInstruction: 'be kind', temperature: 0.6 }),
    { contents, systemInstruction: 'be kind' });
});

test('long chats keep the newest messages and start with the user', () => {
  const contents = Array.from({ length: 101 }, (_, i) => msg(i % 2 ? 'model' : 'user', `m${i}`));
  const out = boundAiRequest({ contents })!.contents;
  assert.ok(out.length <= 40);
  assert.equal(out[0].role, 'user');
  assert.equal(out.at(-1)!.parts[0].text, 'm100');
});

test('size and prompt are capped', () => {
  const r = boundAiRequest({ contents: Array.from({ length: 40 }, () => msg('user', 'x'.repeat(50_000))), systemInstruction: 'y'.repeat(99_999), temperature: 99 })!;
  assert.ok(r.contents.reduce((n, m) => n + m.parts[0].text.length, 0) <= 60_000);
  assert.equal(r.systemInstruction!.length, 4_000);
});

test('the daily AI limit stops calls once it is reached', async () => {
  process.env.GEMINI_DAILY_LIMIT = '2';
  const go = () => withinDailyAiLimit(getRedis());
  assert.deepEqual([await go(), await go(), await go()], [true, true, false]);
  assert.equal([...ttl.values()][0], 2 * 24 * 3600);
});

test('requests never end with a reply, which Google refuses', () => {
  const out = boundAiRequest({ contents: [msg('user', 'hi'), msg('model', 'hello')] })!.contents;
  assert.deepEqual(out, [msg('user', 'hi')]);
});
