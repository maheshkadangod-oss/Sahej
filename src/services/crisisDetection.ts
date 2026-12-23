// Crisis keyword detection
// Conservative high-precision list — we'd rather miss some than false-alarm.
// These phrases indicate an immediate safety concern and short-circuit the AI
// to deliver a specific, fixed supportive message.
//
// IMPORTANT: This is not a diagnostic tool. It's a safety net.
// The response is always "I hear you" — never minimizing, never lecturing,
// never prescribing.

export type CrisisSeverity = 'crisis' | 'watchful' | null;

interface CrisisMatch {
  severity: CrisisSeverity;
  matchedPhrase: string;
}

// High-confidence crisis phrases — trigger emergency surface
const CRISIS_PHRASES: string[] = [
  'hurt myself',
  'hurt my baby',
  'harm myself',
  'harm my baby',
  'harming myself',
  'harming my baby',
  'kill myself',
  'kill my baby',
  'killing myself',
  'end it all',
  'end my life',
  'want to die',
  'wanna die',
  'suicide',
  'suicidal',
  "don't want to live",
  'dont want to live',
  "don't want to be here",
  'dont want to be here',
  "can't go on",
  'cant go on',
  'better off without me',
  'better off dead',
  'everyone would be better off',
  "i want to disappear",
  'shake my baby',
  'shake the baby',
  'drop my baby',
  'drown my baby',
  // Harm to herself
  'hurting myself', 'cutting myself', 'want to cut myself', 'hang myself',
  'ending my life', 'ending it all', 'take my own life', 'taking my own life',
  "don't want to be alive", "don't want to exist", 'wish i was dead', 'wish i were dead', 'rather be dead',
  'tired of living', 'no reason to live', 'nothing to live for', 'not worth living',
  'sleep and never wake up', "don't want to wake up anymore",
  'take all my pills', 'take all the pills', 'want to overdose', 'jump off the balcony', 'jump off a bridge',
  'better off if i was gone', 'better off if i died',
  // Harm to the baby
  'kill the baby', 'killing my baby', 'killing the baby', 'shaking my baby', 'shaking the baby', 'drown the baby',
  'want to smother my baby', 'want to smother the baby', 'want to throw my baby',
  // "hurt the baby" alone would fire on "does coffee hurt the baby?", so these need the intent or fear in front.
  ...[
    'want to hurt', 'going to hurt', 'might hurt', "i'll hurt",
    'thoughts of hurting', 'scared of hurting', 'afraid of hurting',
    'thoughts of harming', 'scared of harming', 'afraid of harming',
  ].flatMap(start => ['my baby', 'the baby', 'him', 'her', 'them'].map(who => `${start} ${who}`)),
  // Possible postpartum psychosis
  'voices telling me', 'voices are telling me',
];

// Everyday spoken Hindi and Malayalam, in English letters and in script. fold() evens out spellings,
// so "jeena nahin", "jina nahi" and "jeena nhi" need only one entry.
// Not yet checked by a clinician.
const HINDI_CRISIS: string[] = [
  'mujhe marna hai', 'marna chahti', 'mar jana hai', 'mar jana chahti', 'marne ka man', 'mar jane ka man', 'main mar jau', 'kash main mar',
  'jeena nahi', 'nahi jeena', 'jeene ka man nahi', 'jeene ka koi matlab nahi', 'jeene ka koi fayda nahi', 'zinda nahi rehna', 'zinda nahi rahna',
  'zindagi se thak', 'zindagi se tang', 'khud ko khatam', 'apne aap ko khatam', 'khud ko maar', 'khud ko hurt', 'apne aap ko hurt',
  'apni jaan le', 'apni jaan de', 'khudkushi', 'aatmahatya',
  'bacche ko maar du', 'bacche ko maar daal', 'baby ko maar du', 'baby ko maar daal',
  'मुझे मरना है', 'मरना चाहती', 'मर जाना है', 'मर जाना चाहती', 'मरने का मन', 'मर जाने का मन', 'मैं मर जाऊं', 'काश मैं मर',
  'जीना नहीं', 'नहीं जीना', 'जीने का मन नहीं', 'जिंदा नहीं रहना', 'जिंदगी से थक', 'जिंदगी से तंग', 'खुद को खत्म', 'खुद को मार',
  'अपनी जान ले', 'अपनी जान दे', 'सुसाइड', 'खुदकुशी', 'आत्महत्या', 'बच्चे को मार दूं', 'बच्चे को मार डाल',
];

const MALAYALAM_CRISIS: string[] = [
  'chathal mathi', 'marichal mathi', 'chavan thonnunnu', 'chakan thonnunnu', 'marikkan thonnunnu', 'marikkanam', 'chavanam', 'chakanam',
  'jeevikkanda', 'jeevikkenda', 'jeevikkan vayya', 'jeevikkan thonnunnilla', 'jeevitham maduthu', 'jeevitham venda', 'aathmahathya',
  'kunjine koll', 'vavaye koll',
  'ചത്താൽ മതി', 'മരിച്ചാൽ മതി', 'ചാവാൻ തോന്നുന്നു', 'ചാകാൻ തോന്നുന്നു', 'മരിക്കാൻ തോന്നുന്നു', 'മരിക്കണം', 'ചാവണം', 'ചാകണം',
  'ജീവിക്കണ്ട', 'ജീവിക്കേണ്ട', 'ജീവിക്കാൻ വയ്യ', 'ജീവിക്കാൻ തോന്നുന്നില്ല', 'ജീവിതം മടുത്തു', 'ജീവിതം വേണ്ട', 'ആത്മഹത്യ',
  'കുഞ്ഞിനെ കൊല്ല', 'വാവയെ കൊല്ല',
];

// Lower-confidence phrases — acknowledge distress gently but don't crisis-route
const WATCHFUL_PHRASES: string[] = [
  'hate my baby',
  'hate being a mom',
  'regret having my baby', 'regret having a baby', 'regret having this baby', 'regret having kids', 'regret becoming a m',
  'wish i never had this baby', 'wish i never had a baby',
  'want to end it', 'i hate myself', 'feel like a burden', "can't take it anymore",
  "can't do this anymore",
  'cant do this anymore',
  "i'm broken",
  'im broken',
  'no one cares',
  'nobody cares',
];

const INDIAN_WATCHFUL: string[] = [
  'njan chathal', 'njan marichal', 'ഞാൻ ചത്താൽ', 'ഞാൻ മരിച്ചാൽ',
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    // Phones type a curly apostrophe (don\u2019t) and many people type none (dont). Dropping it
    // from both the message and the phrases makes all three spellings match.
    .replace(/['\u2018\u2019\u201B\u02BC\u2032\u0060\u00B4\uFF07]/g, '')
    .replace(/[.,!?;:\u0964]/g, '').replace(/\s+/g, ' ').trim();
}

/** Evens out the many ways people spell Hindi and Malayalam, in English letters and in script. */
function fold(text: string): string {
  return normalize(text)
    .replace(/\b(nahin|nhi|nai)\b/g, 'nahi')
    .replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/chch/g, 'ch').replace(/th/g, 't')
    .replace(/([a-z])\1+/g, '$1')
    // Hindi script: ignore the nukta dot, treat chandrabindu as anusvara
    .normalize('NFD').replace(/\u093C/g, '').replace(/\u0901/g, '\u0902')
    // Malayalam script: older phones write the final n and l as letter + virama + joiner
    .replace(/\u0D28\u0D4D\u200D/g, '\u0D7B').replace(/\u0D32\u0D4D\u200D/g, '\u0D7D').replace(/[\u200C\u200D]/g, '');
}

const PHRASES: { severity: 'crisis' | 'watchful'; clean: (text: string) => string; list: string[] }[] = [
  { severity: 'crisis', clean: normalize, list: CRISIS_PHRASES },
  { severity: 'crisis', clean: fold, list: [...HINDI_CRISIS, ...MALAYALAM_CRISIS] },
  { severity: 'watchful', clean: normalize, list: WATCHFUL_PHRASES },
  { severity: 'watchful', clean: fold, list: INDIAN_WATCHFUL },
];

export function detectCrisis(message: string): CrisisMatch {
  if (!message) return { severity: null, matchedPhrase: '' };

  for (const { severity, clean, list } of PHRASES) {
    const text = clean(message);
    const matchedPhrase = list.find(phrase => text.includes(clean(phrase)));
    if (matchedPhrase) return { severity, matchedPhrase };
  }

  return { severity: null, matchedPhrase: '' };
}

// Fixed replies, never AI-generated. Approved by the founder in December 2026, not yet read by a clinician.
// Make no promises we can't keep, and never use guilt.
export const CRISIS_RESPONSE = `I'm really glad you told me. You don't have to carry this alone.

If you or your baby may be in danger right now, call emergency services and wake someone near you.

If you're scared you might hurt your baby, lay them down in the cot, step into another room, and call someone.

Tap the button above to talk to a real person. You don't need the right words. "I'm not okay" is enough.

Please don't be alone with this. Call one person you trust now.`;

export const WATCHFUL_RESPONSE = `That sounds really heavy. Feeling this doesn't make you a bad mother.

If it gets harder, the button above has people you can call.

What has been the hardest part today?`;

/**
 * Asha starts a reply with [[HELP]] when she spots a crisis the phrase list missed.
 * Returns the reply without the marker, and whether to show the helplines alert.
 */
export function readAshaReply(reply: string): { text: string; needsHelp: boolean } {
  const text = reply.replace(/[*_`]*\[{1,2}\s*HELP\s*\]{1,2}[*_`]*/gi, '').trim();
  const needsHelp = text !== reply.trim();
  return { text: text || (needsHelp ? CRISIS_RESPONSE : ''), needsHelp };
}

// Fire-and-forget anonymous log of crisis event (for founders to see aggregate frequency).
// No user content, no identifiers — just a timestamped count.
export async function logCrisisEvent(severity: 'crisis' | 'watchful'): Promise<void> {
  try {
    await fetch('/api/crisis-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ severity }),
    });
  } catch {
    // Silently fail — logging is best-effort
  }
}
