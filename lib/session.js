import { createHash, randomBytes } from 'node:crypto';
import { q, ready } from './db.js';
import { Bad, cookies } from './http.js';
const NAME = '__Host-dsa', DAYS = 30, hash = t => createHash('sha256').update(t).digest('hex');
export const cookie = (name, value, age) => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
export const token = () => randomBytes(32).toString('base64url');
export async function start(res, userId, extra = []) {
  const t = token(); await q(`delete from sessions where expires_at < now()`); await q(`insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + interval '${DAYS} days')`, [hash(t), userId]);
  res.setHeader('Set-Cookie', [cookie(NAME, t, DAYS * 86400), ...extra]);
}
export async function user(req) { const t = cookies(req)[NAME]; if (!t || !ready()) return null; return (await q(`select u.* from sessions s join users u on u.id = s.user_id where s.token_hash = $1 and s.expires_at > now()`, [hash(t)]))[0] || null; }
export async function must(req) { if (!ready()) throw new Bad(503, 'Accounts are not switched on yet'); const u = await user(req); if (!u) throw new Bad(401, 'Sign in first'); return u; }
export async function stop(req, res) { const t = cookies(req)[NAME]; if (t && ready()) await q(`delete from sessions where token_hash = $1`, [hash(t)]); res.setHeader('Set-Cookie', cookie(NAME, '', 0)); }
