import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localEmergency, urgencyOf, whatsappLink } from '../src/data/emergency';
import { redFlags } from '../src/data/redFlags';

test('the emergency number matches the country, and is never guessed', () => {
  assert.equal(localEmergency('Asia/Kolkata')?.number, '112');
  assert.equal(localEmergency('Asia/Calcutta')?.number, '112');
  assert.equal(localEmergency('Asia/Dubai')?.number, '998');
  assert.equal(localEmergency('Europe/London')?.number, '999');
  assert.equal(localEmergency('Australia/Perth')?.number, '000');
  assert.equal(localEmergency('America/Toronto')?.number, '911');
  assert.equal(localEmergency('Asia/Riyadh'), null);
  assert.equal(localEmergency('UTC'), null);
});

test('the most serious sign decides, and nothing ticked is not an all-clear', () => {
  assert.equal(urgencyOf(['today', 'now', 'today']), 'now');
  assert.equal(urgencyOf(['today']), 'today');
  assert.equal(urgencyOf([]), null);
});

test('a baby who is hard to wake is an emergency, not a call for later today', () => {
  const about = redFlags.filter(f => /hard to wake|difficult to wake/i.test(f.title + f.detail));
  assert.ok(about.length);
  for (const f of about) assert.equal(f.severity, 'now', f.id);
});

test('the WhatsApp message keeps its words and names no recipient', () => {
  const url = new URL(whatsappLink("I'm having a hard day. Can you call me?"));
  assert.equal(url.pathname, '/');
  assert.equal(url.searchParams.get('text'), "I'm having a hard day. Can you call me?");
});
