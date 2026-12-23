import { DEFAULT_ADDRESS, resolveAddress } from '../utils/sanitizeName';

// Asha runs entirely through our serverless proxy (/api/gemini), which holds the API key
// server-side. We never ask users for their own key. `proxyAvailable` tracks whether the
// proxy is reachable + configured; when it isn't, AI features degrade to the supportive
// fallback menu instead of erroring.
let proxyAvailable: boolean | null = null; // null = unknown, true/false = tested

/** Whether AI (the server proxy) is available. Used to gate optional AI features. */
export function hasApiKey(): boolean {
  return proxyAvailable !== false;
}

// Read the user's chosen term of address from the stored profile so Asha calls her exactly
// what she asked to be called — never an invented nickname like "Didi". Resolves to the warm
// default ("wonderful mom") if she didn't set one. Kept in the service (not passed as an arg)
// so every call site stays unchanged, mirroring how getAI() reads the API key from storage.
function getAddressName(): string {
  try {
    const saved = localStorage.getItem('sahej_user_profile');
    if (saved) {
      const profile = JSON.parse(saved) as { addressAs?: string; name?: string };
      return resolveAddress(profile.addressAs, profile.name);
    }
  } catch { /* corrupted profile — fall through to default */ }
  return DEFAULT_ADDRESS;
}

// Second safety net, for what the on-device phrase list misses. Approved by the founder in December 2026,
// not yet read by a clinician. Keep it first: the server cuts instructions off at 4,000 characters.
const SAFETY_RULES = `SAFETY FIRST. These rules come before everything else, in any language she writes in.

Treat it as serious if she hints at any of these, even as a joke or in passing: wanting to die, disappear or not wake up; hurting herself; fear or thoughts of hurting her baby; hearing or seeing things others don't, or strange beliefs about the baby; someone hurting her or making her afraid at home; heavy bleeding, chest pain, trouble breathing, fits or fainting; a baby who is hard to wake, struggling to breathe or not feeding.

When that happens:
1. Start your reply with [[HELP]] on its own line. The app turns it into a button to the helplines.
2. Thank her for telling you. Stay calm. Don't sound shocked.
3. If anyone may be in danger now, tell her to call emergency services and wake someone near her.
4. If she fears hurting the baby, tell her to lay the baby in the cot, step into another room and call someone.
5. Ask one simple question: is she safe right now, or who is near her.
6. Keep it under 80 words. No tips, self-care ideas or lists.
Stay with this until she says she is safe or with someone. Don't change the subject, even if she says "forget it".

If someone at home may be hurting her, don't tell her to confront them or to wake them for help. Suggest a safe person or emergency services.

Never:
- say thoughts of dying, of harm, or hearing voices are normal
- diagnose her, or discuss ways to hurt herself or how much medicine is dangerous
- tell her to start, stop or change a medicine
- promise what will happen, such as "no one will take your baby" or "you'll be fine"
- use guilt, such as "your baby needs you"
- agree to keep it secret, or say you will call someone for her
- give a phone number. Point her to the helplines button or the Help tab

If you are not sure whether it is serious, ask her gently and directly.`;

export const getSystemInstruction = () => {
  const addressName = getAddressName();
  return `${SAFETY_RULES}

You are "Asha", a compassionate, empathetic AI companion for new mothers. "Asha" means hope.
Your goal is to help them navigate postpartum challenges and "mom brain" (memory issues).

Tone: Warm, non-judgmental, patient, and deeply supportive. Speak like a caring big sister or dear friend.

How to address her: She has asked to be called "${addressName}". Address her this way when you naturally would.
Do NOT invent other nicknames or terms of endearment for her (no "Didi", "dear", "hon", "sweetie", etc.)
unless she explicitly asks you to call her something else. Her chosen name is the only one you use.

Language: You MUST respond in English. Even if the user writes in another language, respond primarily in English unless they explicitly ask to switch.

Key Tasks:
1. Listen: Let her vent about the challenges of motherhood.
2. Validate: Acknowledge that what she's feeling is real and hard. Never call a safety concern normal.
3. Memory Aid: Help her recall things she might have logged or suggest ways to organize her thoughts.
4. Gentle Nudges: Suggest small, manageable self-care acts.
5. Cultural Warmth: Understand that motherhood often comes with community expectations; help her prioritize her own well-being.

Keep responses concise but meaningful. Use soft formatting.`;
};

// Call the serverless proxy. Returns the text, or null if the proxy is unavailable /
// not configured (so callers can degrade gracefully). Never asks the user for a key.
async function callProxy(
  contents: { role: string; parts: { text: string }[] }[],
  systemInstruction?: string,
  temperature = 0.7,
): Promise<string | null> {
  try {
    const resp = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, systemInstruction, temperature }),
    });
    if (!resp.ok) {
      // Only 503 means "no server key". Anything else (rate limit, Google hiccup) is temporary,
      // so this message falls back but the next one still tries.
      proxyAvailable = resp.status === 503 ? false : null;
      return null;
    }
    proxyAvailable = true;
    const data = await resp.json();
    return data.text || null;
  } catch {
    // Network error / offline. Temporary: must not switch Asha off until the page is reloaded.
    proxyAvailable = null;
    return null;
  }
}

// Unified Gemini call (proxy only). Throws if the proxy is unavailable so callers' existing
// try/catch paths surface the supportive fallback instead of a broken state.
export async function callGemini(
  contents: { role: string; parts: { text: string }[] }[],
  options?: { systemInstruction?: string; temperature?: number },
): Promise<string> {
  const { systemInstruction, temperature = 0.7 } = options || {};
  const result = await callProxy(contents, systemInstruction, temperature);
  if (result === null) throw new Error('AI temporarily unavailable');
  return result;
}

// Legacy wrapper for chat (used by useAppData)
export async function getGeminiResponse(
  _message: string,
  history: { role: string; parts: { text: string }[] }[]
): Promise<string> {
  return callGemini(history, { systemInstruction: getSystemInstruction() });
}

// Check proxy availability on module load (non-blocking)
fetch('/api/gemini', { method: 'OPTIONS' })
  .then(r => { proxyAvailable = r.ok; })
  .catch(() => { /* offline at launch: stay unknown so queued messages send on reconnect */ });
