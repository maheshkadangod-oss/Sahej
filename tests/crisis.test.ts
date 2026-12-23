import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectCrisis } from '../src/services/crisisDetection';
import { helplineData, telHref } from '../src/data/helplines';

test('phrases match with the curly apostrophes phones type', () => {
  for (const a of ["'", '\u2019', '\u2018', '\u02BC', '`']) {
    assert.equal(detectCrisis(`I don${a}t want to live`).severity, 'crisis', a);
    assert.equal(detectCrisis(`I can${a}t go on.`).severity, 'crisis', a);
    assert.equal(detectCrisis(`I can${a}t do this anymore`).severity, 'watchful', a);
  }
});

test('ordinary messages do not trigger it', () => {
  for (const s of ['The baby won\u2019t sleep', 'I\u2019m so tired today', '']) assert.equal(detectCrisis(s).severity, null, s);
});

test('every Call button dials plain digits', () => {
  assert.equal(telHref('800-HOPE (4673)'), 'tel:8004673');
  assert.equal(telHref('+254 722 178 177'), 'tel:+254722178177');
  for (const c of helplineData) for (const h of c.helplines) {
    if (h.type !== 'text') assert.match(telHref(h.number), /^tel:\+?\d{3,13}$/, h.name);
  }
});
