import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method not allowed' });
  }

  try {
    const { machine_id } = req.body;
    if (!machine_id) {
      return res.status(400).json({ error: 'missing machine_id' });
    }

    // Already authorized?
    const existing = await kv.get('auth:' + machine_id);
    if (existing && existing.expire_time > Date.now()) {
      return res.status(200).json({ status: 'authorized', expire_time: existing.expire_time, days: existing.days });
    }

    // Rate limit: skip notification if requested within 5 min
    const now = Date.now();
    let needNotify = true;
    const device = await kv.get('device:' + machine_id);
    if (device && device.status === 'pending' && (now - device.request_time) < 5 * 60 * 1000) {
      needNotify = false;
    }

    // Save pending request
    await kv.set('device:' + machine_id, { machine_id, request_time: now, status: 'pending' });

    // Send ServerChan notification
    if (needNotify) {
      const origin = 'https://' + req.headers.host;
      fetch('https://sctapi.ftqq.com/' + process.env.SENDKEY + '.send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          title: 'Auth Request - ' + machine_id.substring(0, 8),
          desp: 'Device `' + machine_id.substring(0, 8) + '...` requests authorization.\n\n[Click to manage](' + origin + '/admin)',
        }),
      }).catch(() => {});
    }

    return res.status(200).json({ status: 'pending' });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
