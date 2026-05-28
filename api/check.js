import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  const mid = req.query.mid;
  if (!mid) {
    return res.status(400).json({ error: 'missing mid' });
  }

  // Check if approved
  const auth = await kv.get('auth:' + mid);
  if (auth && auth.expire_time > Date.now()) {
    return res.status(200).json({ status: 'authorized', expire_time: auth.expire_time, days: auth.days });
  }

  // Return device status
  const device = await kv.get('device:' + mid);
  if (device) {
    return res.status(200).json(device);
  }

  return res.status(200).json({ status: 'unknown' });
}
