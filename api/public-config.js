/**
 * /api/public-config - Serves non-secret Supabase public config from Vercel Environment Variables.
 */
module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    url: process.env.SUPABASE_URL || 'https://mjjopheuuxsjljusakiv.supabase.co',
    anonKey: process.env.SUPABASE_ANON_KEY || ''
  });
};
