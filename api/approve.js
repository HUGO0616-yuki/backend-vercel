import { kv } from '@vercel/kv';

const BUILTIN_APPROVE_KEY = 'builtin-approve-key-2024'; // For quick approve from mobile
const ADMIN_KEY = process.env.ADMIN_KEY || 'admin-secret-key-2024';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method not allowed' });
  }

  try {
    const { machine_id, days, admin_key } = req.body;
    if (!machine_id) {
      return res.status(400).json({ error: 'missing machine_id' });
    }

    // Accept either builtin key (for mobile quick approve) or admin key (for admin panel)
    if (admin_key !== BUILTIN_APPROVE_KEY && admin_key !== ADMIN_KEY) {
      return res.status(403).json({ error: 'unauthorized' });
    }

    const approveDays = Math.min(Math.max(parseInt(days) || 30, 1), 365);
    const now = Date.now();
    const expireTime = now + approveDays * 24 * 60 * 60 * 1000;

    await kv.set('auth:' + machine_id, {
      machine_id,
      approved_time: now,
      expire_time: expireTime,
      days: approveDays,
    });

    // Update device status
    const dev = (await kv.get('device:' + machine_id)) || {};
    await kv.set('device:' + machine_id, {
      ...dev,
      machine_id,
      status: 'approved',
      expire_time: expireTime,
    });

    return res.status(200).json({ status: 'approved', expire_time: expireTime });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
