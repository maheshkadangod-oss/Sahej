// A tiny in-memory stand-in for Upstash's REST API, so tests run the real handlers and the real
// Redis client without touching a real database. Any other network call throws.
export const store = new Map<string, any>();
export const ttl = new Map<string, number>();
/** Commands to drop, to simulate failures. */
export const failing = { on: false };

function run([cmd, key, ...a]: any[]): any {
  switch (String(cmd).toUpperCase()) {
    case 'GET': return store.has(key) ? store.get(key) : null;
    case 'SET': store.set(key, a[0]); if (String(a[1]).toUpperCase() === 'EX') ttl.set(key, a[2]); return 'OK';
    case 'DEL': return store.delete(key) ? 1 : 0;
    case 'INCR': { const n = Number(store.get(key) || 0) + 1; store.set(key, n); return n; }
    case 'EXPIRE':
      if (String(a[1]).toUpperCase() === 'NX' && ttl.has(key)) return 0;
      ttl.set(key, a[0]); return 1;
    case 'SADD': { const s = store.get(key) || new Set(); s.add(a[0]); store.set(key, s); return 1; }
    case 'SREM': return store.get(key)?.delete(a[0]) ? 1 : 0;
    case 'SCARD': return store.get(key)?.size || 0;
    case 'SMEMBERS': return [...(store.get(key) || [])];
    default: throw new Error(`fakeRedis: unsupported ${cmd}`);
  }
}

const b64 = (v: any): any =>
  typeof v === 'string' ? Buffer.from(v).toString('base64') : Array.isArray(v) ? v.map(b64) : v;

process.env.KV_REST_API_URL = 'https://redis.test';
process.env.KV_REST_API_TOKEN = 'test';

globalThis.fetch = (async (input: any, init: any) => {
  const url = String(input);
  if (!url.startsWith('https://redis.test')) throw new Error(`Unexpected network call: ${url}`);
  if (failing.on) throw new Error('redis down');
  const body = JSON.parse(init.body);
  const out = Array.isArray(body[0]) ? body.map((c: any) => ({ result: b64(run(c)) })) : { result: b64(run(body)) };
  return new Response(JSON.stringify(out), { status: 200 });
}) as typeof fetch;

export function reset() { store.clear(); ttl.clear(); failing.on = false; }
export const json = (key: string) => {
  const v = store.get(key);
  return typeof v === 'string' ? JSON.parse(v) : v;
};

/** Call a Vercel handler and return what it sent. */
export async function call(handler: any, req: { method?: string; body?: any; query?: any; headers?: any }) {
  const res: any = {
    statusCode: 200, body: undefined, headers: {} as Record<string, string>,
    setHeader(k: string, v: string) { this.headers[k] = v; return this; },
    status(c: number) { this.statusCode = c; return this; },
    json(b: any) { this.body = b; return this; },
    end() { return this; },
  };
  await handler({ method: 'POST', query: {}, headers: { 'x-real-ip': '1.1.1.1' }, ...req }, res);
  return res as { statusCode: number; body: any; headers: Record<string, string> };
}
