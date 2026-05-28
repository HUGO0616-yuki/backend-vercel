import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  const key = req.query.key;
  if (key !== process.env.ADMIN_KEY) {
    return res.status(403).json({ error: 'unauthorized' });
  }

  const devices = [];
  const auths = [];

  // Scan devices
  const deviceKeys = await kv.keys('device:*');
  for (const k of deviceKeys) {
    const data = await kv.get(k);
    if (data) devices.push(data);
  }

  // Scan auths
  const authKeys = await kv.keys('auth:*');
  for (const k of authKeys) {
    const data = await kv.get(k);
    if (data) auths.push(data);
  }

  return res.status(200).json({ devices, auths });
}
