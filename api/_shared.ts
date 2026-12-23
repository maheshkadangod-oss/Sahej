import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Redis } from '@upstash/redis';

// Who may log in to the admin dashboard. Set ADMIN_EMAILS in Vercel (comma-separated).
// Fails closed: if it is unset or empty, nobody is an admin. Never hard-code addresses here.
function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
}
export function adminConfigured(): boolean {
  return adminEmails().length > 0;
}
export function isAdminEmail(email: unknown): email is string {
  return typeof email === 'string' && adminEmails().includes(email.trim().toLowerCase());
}

// Redis singleton — returns null if not configured (graceful degradation)
let redis: Redis | null = null;
export function getRedis(): Redis | null {
  if (redis) return redis;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  // The client's default is 5 slow retries, which held every request for about 4 seconds when
  // the database was down. Two quick ones, then callers use their fallback.
  redis = new Redis({ url, token, retry: { retries: 2, backoff: () => 100 } });
  return redis;
}

// CORS helper. ALLOWED_ORIGINS env var (comma-separated) is the explicit allowlist.
// If unset, in production we fall back to the deployment's own production URL only — never '*'.
// In dev / preview (when no VERCEL_PROJECT_PRODUCTION_URL), we permit any origin so local
// testing isn't blocked.
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
const PROD_ORIGIN = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : '';

function originAllowed(origin: string): boolean {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.length > 0) return ALLOWED_ORIGINS.includes(origin);
  if (PROD_ORIGIN) return origin === PROD_ORIGIN;
  return true; // dev / preview — no prod URL known, allow.
}

export function cors(req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin || '';
  if (originAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

// Rate limiting. Redis-backed when available (survives across lambda instances), with
// in-memory fallback for the rare case Redis isn't configured. Async — callers must await.
const memoryMap = new Map<string, { count: number; resetAt: number }>();
function memoryLimit(ip: string, scope: string, maxPerMinute: number): boolean {
  const now = Date.now();
  if (memoryMap.size > 500) {
    for (const [k, e] of memoryMap) if (now > e.resetAt) memoryMap.delete(k);
  }
  const key = `${scope}:${ip}`;
  const entry = memoryMap.get(key);
  if (!entry || now > entry.resetAt) {
    memoryMap.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxPerMinute) return false;
  entry.count++;
  return true;
}

export async function rateLimit(
  redis: Redis | null,
  ip: string,
  scope: string,
  maxPerMinute: number,
): Promise<boolean> {
  if (redis) {
    try {
      const key = `rl:${scope}:${ip}`;
      // Count and expiry go in one transaction. As two separate calls, a dropped second call
      // left a counter that never expired and locked that person out for good.
      const [n] = await redis.multi().incr(key).expire(key, 60, 'NX').exec<[number, number]>();
      return n <= maxPerMinute;
    } catch {
      // Redis hiccup — fall through to in-memory so we still throttle abuse.
    }
  }
  return memoryLimit(ip, scope, maxPerMinute);
}

// Random ids made by the app on the device (visitor id, push token). Never a name or email.
export function isDeviceId(v: unknown): v is string {
  return typeof v === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(v);
}
// How long per-day visitor sets are kept.
export const VISITOR_DAYS = 45;

// Admin token verification
export async function verifyAdmin(req: VercelRequest, redis: Redis): Promise<string | null> {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return null;
  const token = auth.slice(7);
  const email = await redis.get<string>(`admin_session_${token}`);
  return isAdminEmail(email) ? email : null;
}

// Total AI calls allowed per UTC day across everyone. Bounds the Gemini bill if someone
// scripts the endpoint. When it is hit, the app shows its pre-written support menu instead.
// Crisis detection runs on the device and never depends on this.
export async function withinDailyAiLimit(redis: Redis | null): Promise<boolean> {
  if (!redis) return true;
  const limit = Number(process.env.GEMINI_DAILY_LIMIT) || 2000;
  try {
    const key = `ai_calls:${new Date().toISOString().slice(0, 10)}`;
    const [n] = await redis.multi().incr(key).expire(key, 2 * 24 * 3600, 'NX').exec<[number, number]>();
    return n <= limit;
  } catch {
    return true; // Redis trouble should not take Asha away; the per-minute limit still applies.
  }
}

// Turn an untrusted AI request body into a bounded one, or null if it is not usable.
// Long chats are trimmed to the most recent messages, not rejected.
const MAX_MESSAGES = 40;
const MAX_MESSAGE_CHARS = 8_000;
const MAX_TOTAL_CHARS = 60_000;
const MAX_SYSTEM_CHARS = 4_000;

export interface AiRequest {
  contents: { role: 'user' | 'model'; parts: { text: string }[] }[];
  systemInstruction?: string;
  temperature: number;
}

export function boundAiRequest(body: any): AiRequest | null {
  if (!body || !Array.isArray(body.contents)) return null;

  const contents: AiRequest['contents'] = [];
  let total = 0;
  for (const m of body.contents.slice(-MAX_MESSAGES).reverse()) {
    const text = Array.isArray(m?.parts)
      ? m.parts.map((p: any) => (typeof p?.text === 'string' ? p.text : '')).join('').slice(0, MAX_MESSAGE_CHARS)
      : '';
    if (!text) continue;
    if (total + text.length > MAX_TOTAL_CHARS) break;
    total += text.length;
    contents.unshift({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text }] });
  }
  // A conversation has to open with her words, not with a reply cut off from its question.
  while (contents.length > 0 && contents[0].role === 'model') contents.shift();
  if (contents.length === 0) return null;

  const t = typeof body.temperature === 'number' && Number.isFinite(body.temperature) ? body.temperature : 0.7;
  return {
    contents,
    ...(typeof body.systemInstruction === 'string' && body.systemInstruction
      ? { systemInstruction: body.systemInstruction.slice(0, MAX_SYSTEM_CHARS) }
      : {}),
    temperature: Math.min(1, Math.max(0, t)),
  };
}
