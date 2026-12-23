import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CRISIS_RESPONSE, readAshaReply } from '../src/services/crisisDetection';
import { boundAiRequest } from '../api/_shared';

test('the help marker opens the alert and never reaches her', () => {
  for (const m of ['[[HELP]]\n', '[[help]] ', '**[[HELP]]**\n\n', '[HELP]\n']) {
    assert.deepEqual(readAshaReply(`${m}Thank you for telling me.`), { text: 'Thank you for telling me.', needsHelp: true }, m);
  }
  assert.deepEqual(readAshaReply('[[HELP]]'), { text: CRISIS_RESPONSE, needsHelp: true });
});

test('ordinary replies are left alone', () => {
  const text = 'Asking for help is **strong**. [Help tab] is there too.';
  assert.deepEqual(readAshaReply(text), { text, needsHelp: false });
});

test('safety rules come first and survive the server limit whole, even with a long name', async () => {
  Object.assign(globalThis, {
    fetch: async () => ({ ok: false }),
    localStorage: { getItem: () => JSON.stringify({ addressAs: 'A'.repeat(500) }) },
  });
  const { getSystemInstruction } = await import('../src/services/gemini');
  const sent = boundAiRequest({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }], systemInstruction: getSystemInstruction() })!;
  assert.ok(sent.systemInstruction!.startsWith('SAFETY FIRST'));
  assert.equal(sent.systemInstruction, getSystemInstruction());
  assert.doesNotMatch(sent.systemInstruction!, /feeling is normal/);
});
