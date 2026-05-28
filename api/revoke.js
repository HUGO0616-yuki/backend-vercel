import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method not allowed' });
  }

  try {
    const { machine_id, admin_key } = req.body;
    if (admin_key !== process.env.ADMIN_KEY) {
      return res.status(403).json({ error: 'unauthorized' });
    }

    await kv.delete('auth:' + machine_id);

    const dev = (await kv.get('device:' + machine_id)) || {};
    await kv.set('device:' + machine_id, {
      ...dev,
      machine_id,
      status: 'revoked',
    });

    return res.status(200).json({ status: 'revoked' });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
