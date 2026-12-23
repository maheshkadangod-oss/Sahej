import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getRedis, cors, rateLimit, isDeviceId, VISITOR_DAYS } from './_shared.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const ip = (req.headers['x-real-ip'] as string) || 'unknown';
  const redis = getRedis();
  if (!(await rateLimit(redis, ip, 'register', 5))) return res.status(429).json({ error: 'Too many requests' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { name, email, babyName, babyBirthDate } = body;

    // Erasure request (DPDP right): remove everything we hold that can be tied to this person.
    // That is the sign-up record, any feedback sent with the same email, and this device's
    // visitor id. There are no accounts, so this is keyed by email only: the worst abuse is
    // taking someone off a contact list. The reply never says whether a record existed, because
    // being signed up to a postpartum app is itself private.
    if (body.action === 'delete') {
      if (!redis) return res.status(200).json({ success: true });
      const target = typeof email === 'string' ? email.toLowerCase().trim().slice(0, 100) : '';
      if (target) {
        const users = (await redis.get<any[]>('registered_users')) || [];
        const keptUsers = users.filter((u: any) => u.email !== target);
        if (keptUsers.length !== users.length) await redis.set('registered_users', keptUsers);

        const feedback = (await redis.get<any[]>('feedback_items')) || [];
        const keptFeedback = feedback.filter((f: any) => f.email !== target);
        if (keptFeedback.length !== feedback.length) await redis.set('feedback_items', keptFeedback);
      }
      if (typeof body.deviceId === 'string' && isDeviceId(body.deviceId)) {
        const p = redis.pipeline();
        p.srem('visitors:all', body.deviceId);
        for (let i = 0; i < VISITOR_DAYS; i++) {
          const day = new Date(Date.now() - i * 24 * 3600 * 1000).toISOString().slice(0, 10);
          p.srem(`visitors:day:${day}`, body.deviceId);
        }
        await p.exec();
      }
      return res.status(200).json({ success: true });
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email required' });
    }

    if (!redis) return res.status(200).json({ success: true }); // No DB configured, silently succeed

    const normalizedEmail = email.toLowerCase().trim().slice(0, 100);
    const existing = await redis.get<any[]>('registered_users') || [];

    const fields = {
      name: String(name || '').trim().slice(0, 50),
      babyName: String(babyName || '').trim().slice(0, 50),
      babyBirthDate: String(babyBirthDate || '').trim().slice(0, 10),
    };

    const idx = existing.findIndex((u: any) => u.email === normalizedEmail);
    if (idx >= 0) {
      // Already registered: fill in blanks only. Anyone can post any email here, so an
      // existing name or birth date must never be overwritten. Same reply as a new sign-up,
      // so nobody can use this to check whether an email is registered.
      const old = existing[idx];
      existing[idx] = {
        ...old,
        name: old.name || fields.name,
        babyName: old.babyName || fields.babyName,
        babyBirthDate: old.babyBirthDate || fields.babyBirthDate,
        updatedAt: Date.now(),
      };
      await redis.set('registered_users', existing);
      return res.status(200).json({ success: true });
    }

    existing.push({ email: normalizedEmail, ...fields, timestamp: Date.now() });
    await redis.set('registered_users', existing);
    // A simple lifetime counter, handy for the admin "number of infos" view.
    await redis.incr('registered_users_count');

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ error: 'Could not register. Try again later.' });
  }
}
