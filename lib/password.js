import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { q } from './db.js';
import { Bad } from './http.js';
const O = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, run = (p, salt) => new Promise((ok, no) => scrypt(p.normalize('NFKC'), salt, 32, O, (e, k) => e ? no(e) : ok(k)));
/* scrypt is slow on purpose, so a stolen table can't be tried out quickly. Each password has its own salt */
export async function hash(p) { const s = randomBytes(16); return `s1$${s.toString('base64url')}$${(await run(p, s)).toString('base64url')}`; }
const EMPTY = 's1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
/* an unknown user takes as long as a wrong password, so nobody can find out which names exist */
export async function same(p, h) { const [, s, k] = (h || EMPTY).split('$'), a = await run(p, Buffer.from(s, 'base64url')), b = Buffer.from(k, 'base64url'); return a.length === b.length && timingSafeEqual(a, b) && !!h; }
export const goodPassword = p => { if (typeof p !== 'string' || p.length < 8) throw new Bad(400, 'The password needs at least 8 characters'); if (p.length > 200) throw new Bad(400, 'The password is too long'); return p; };
export const HANDLE = /^[a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])$/;
export const cleanHandle = h => String(h ?? '').trim().toLowerCase();
/* the code that replaces a forgotten password, because the site has no email address. Only its hash is stored */
export const recovery = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = [...randomBytes(40)].filter(x => x < 248).slice(0, 20).map(x => A[x % 31]).join(''); return c.replace(/(.{5})(?=.)/g, '$1-'); };
export const codeHash = c => createHash('sha256').update(String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')).digest('hex');
/* counts tries in the database, because each function instance has its own memory */
export const who = req => createHash('sha256').update('ip ' + (req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'local')).digest('hex').slice(0, 24);
export async function limit(key, max, minutes) {
  const [r] = await q(`insert into attempts (key, count, until) values ($1, 1, now() + $2 * interval '1 minute') on conflict (key) do update set count = case when attempts.until < now() then 1 else attempts.count + 1 end, until = case when attempts.until < now() then excluded.until else attempts.until end returning count`, [key, minutes]);
  if (r.count > max) throw new Bad(429, 'Too many tries. Wait a few minutes and try again'); if (Math.random() < .02) await q(`delete from attempts where until < now()`);
}
export const clear = key => q(`delete from attempts where key = $1`, [key]);
