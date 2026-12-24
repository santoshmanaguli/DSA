import { github, q } from '../lib/db.js';
import { cookies, go, query, route } from '../lib/http.js';
import { cookie, start } from '../lib/session.js';
export default route({ GET: async (req, res) => {
  const p = query(req), state = cookies(req)['__Host-dsa-state'], clear = cookie('__Host-dsa-state', '', 0);
  if (!github() || !p.get('code') || !state || state !== p.get('state')) { res.setHeader('Set-Cookie', clear); return go(res, '/progress.html?error=signin'); }
  try {
    const t = await (await fetch('https://github.com/login/oauth/access_token', { method: 'POST', signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code: p.get('code'), redirect_uri: `https://${req.headers.host}/api/callback` }) })).json();
    if (!t.access_token) throw new Error('GitHub gave no token: ' + (t.error || 'unknown'));
    const g = await (await fetch('https://api.github.com/user', { signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${t.access_token}`, 'User-Agent': 'dsa-lab', Accept: 'application/vnd.github+json' } })).json(); if (!g.id || !g.login) throw new Error('GitHub gave no user');
    let h = g.login.toLowerCase(); await q(`update users set handle = null where handle = $1 and github_id <> $2 and pass is null`, [h, g.id]); if ((await q(`select 1 from users where handle = $1 and pass is not null`, [h])).length) h = `${h.slice(0, 28)}-${g.id.toString(36)}`; /* someone here already has this name */ /* GitHub names can move to another person */
    const [u] = await q(`insert into users (github_id, handle, name, avatar) values ($1, $2, $3, $4) on conflict (github_id) do update set handle = excluded.handle, name = excluded.name, avatar = excluded.avatar returning id`, [g.id, h, (g.name || g.login).slice(0, 80), g.avatar_url || null]);
    await start(res, u.id, [clear]); go(res, '/progress.html?signed=1');
  } catch (e) { console.error('callback', e); res.setHeader('Set-Cookie', clear); go(res, '/progress.html?error=signin'); }
} });
