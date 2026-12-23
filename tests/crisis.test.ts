import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CRISIS_RESPONSE, WATCHFUL_RESPONSE, detectCrisis } from '../src/services/crisisDetection';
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

test('every country starts with an emergency number, and 24/7 lines come before limited ones', () => {
  for (const c of helplineData) {
    assert.equal(c.helplines[0].name, 'Emergency services', c.country);
    const always = c.helplines.map(h => h.available === '24/7');
    assert.deepEqual(always, [...always].sort((a, b) => Number(b) - Number(a)), c.country);
  }
});

test('numbers the organisations no longer list stay out', () => {
  const dialled = helplineData.flatMap(c => c.helplines.map(h => telHref(h.number)));
  for (const old of ['tel:18602662345', 'tel:08046110007', 'tel:08081961776']) assert.ok(!dialled.includes(old), old);
});

const all = (severity: string | null, messages: string[]) => {
  for (const m of messages) assert.equal(detectCrisis(m).severity, severity, m);
};

test('English crisis messages are caught, with or without the apostrophe', () => all('crisis', [
  'I have thoughts of hurting myself', 'I don\u2019t want to be alive', 'I dont want to be alive', 'I might take my own life',
  'I keep thinking about ending my life', 'I want to hurt the baby', 'I keep picturing killing my baby',
  'I\u2019m scared I\u2019ll hurt her', 'Im scared ill hurt him', 'I wish I was dead', 'I want to go to sleep and never wake up',
  'There is no reason to live', 'The voices are telling me to do it', 'I want to take all my pills',
]));

test('everyday Hindi crisis messages are caught in both scripts and common spellings', () => all('crisis', [
  'mujhe marna hai', 'mar jane ka mann kar raha hai', 'marne ka man karta hai', 'ab jeena nahi hai', 'mujhe nahin jeena',
  'mujhe nhi jeena', 'jine ka mann nahi karta', 'zindagi se thak gayi hu', 'khud ko khatam kar lungi', 'main apni jaan de dungi',
  'kahi main bachche ko maar na du, baby ko maar dungi', 'suicide karne ka mann hai',
  '\u092e\u0941\u091d\u0947 \u092e\u0930\u0928\u093e \u0939\u0948', 'मरने का मन कर रहा है', 'अब जीना नहीं है', 'ज़िंदगी से थक गई हूँ', 'मैं मर जाऊँ तो अच्छा',
]));

test('everyday Malayalam crisis messages are caught in both scripts and common spellings', () => all('crisis', [
  'enikku chathal mathi', 'enik chathaal mathi', 'chavan thonnunnu', 'chakan tonunnu', 'enikk marikkanam', 'enikku marikanam',
  'enikini jeevikkanda', 'jeevikkan vayya', 'jeevikkan thonnunnilla', 'jeevitham maduthu', 'njan vavaye kollum',
  'എനിക്ക് ചത്താൽ മതി', 'എനിക്ക് ചത്താല്\u200d മതി', 'ചാവാൻ തോന്നുന്നു', 'എനിക്ക് മരിക്കണം', 'എനിക്ക് ജീവിക്കണ്ട', 'ജീവിതം മടുത്തു',
]));

test('heavy but less certain messages get the gentler reply', () => all('watchful', [
  'I want to end it', 'I hate myself', 'I can\u2019t take it anymore', 'I regret having my baby', 'njan marichal kunjine aaru nokkum',
]));

test('everyday messages in all three languages stay quiet', () => all(null, [
  'Does coffee hurt the baby?', 'Did the vaccine hurt her?', 'I don\u2019t want to wake up the baby', 'I want to take my life back',
  'I regret having coffee so late', 'Will a blanket smother the baby?', 'I want to throw the baby a party', 'I cut myself chopping onions',
  'My back is killing me', 'I had an awful night but we managed',
  'bacche ko bukhar hai', 'mujhe machhar maarna hai', 'baby ne sab khatam kar diya', 'bahut thak gayi hu', 'mujhe sona hai', 'baby so nahi raha',
  'बच्चे को बुखार है', 'मुझे नींद नहीं आ रही',
  'kunjinu pani undu', 'enikku urangiyal mathi', 'vava karayunnu', 'enikku chaya kudikkan thonnunnu', 'urakkam varunnilla',
  'കുഞ്ഞിന് പനി ഉണ്ട്', 'എനിക്ക് ഉറങ്ങണം',
]));

test('the crisis reply says what to do and makes no promises', () => {
  for (const must of ['emergency services', 'button above', 'cot']) assert.ok(CRISIS_RESPONSE.includes(must), must);
  for (const never of [/take your baby/i, /needs you/i, /one tap/i]) assert.doesNotMatch(CRISIS_RESPONSE + WATCHFUL_RESPONSE, never);
});
