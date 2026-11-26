/**
 * /api/keepalive - Daily Vercel Cron target to register lightweight DB activity in public.app_health.
 */
module.exports = async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.authorization || '';
  if (secret && auth !== `Bearer ${secret}`) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || 'https://mjjopheuuxsjljusakiv.supabase.co';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    return res.status(500).json({ ok: false, error: 'SUPABASE_SERVICE_ROLE_KEY is not configured' });
  }

  try {
    const resp = await fetch(`${supabaseUrl}/rest/v1/app_health?id=eq.1`, {
      method: 'PATCH',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation'
      },
      body: JSON.stringify({ last_ping_at: new Date().toISOString() })
    });
    if (!resp.ok) {
      const txt = await resp.text();
      return res.status(resp.status).json({ ok: false, error: txt });
    }
    const rows = await resp.json();
    return res.status(200).json({ ok: true, pingedAt: rows[0] ? rows[0].last_ping_at : new Date().toISOString() });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
