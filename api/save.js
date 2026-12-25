import { q } from '../lib/db.js';
import { Bad, json, query, route } from '../lib/http.js';
import { must } from '../lib/session.js';
const KEY = /^(code|todo|set|time):[^\u0000-\u001f]{1,160}$/, MAX = 20000;
/* your code, checklists and settings, one row for each. Only what changed is sent */
export default route({
  GET: async (req, res) => { const u = await must(req); json(res, 200, { items: Object.fromEntries((await q(`select key, value from saves where user_id = $1 and ($2 = '' or key like $2)`, [u.id, query(req).get('only') === 'time' ? 'time:%' : ''])).map(r => [r.key, r.value])) }); },
  POST: async (req, res) => {
    const u = await must(req), E = req.data.items && typeof req.data.items === 'object' && !Array.isArray(req.data.items) ? Object.entries(req.data.items) : null; if (!E || E.length > 200) throw new Bad(400, 'Send between 1 and 200 items');
    for (const [k, v] of E) if (!KEY.test(k) || !(v === null || typeof v === 'string')) throw new Bad(400, 'An item is not valid'); else if (v && v.length > MAX) throw new Bad(413, 'One of your programs is too long to save'); const put = E.filter(e => e[1] !== null).map(([k, v]) => [k, v.replaceAll('\u0000', '')]), del = E.filter(e => e[1] === null).map(e => e[0]);
    if (del.length) await q(`delete from saves where user_id = $1 and key = any($2::text[])`, [u.id, del]);
    if (put.length) { const [t] = await q(`select count(*)::int as n, coalesce(sum(length(value)), 0)::int as size from saves where user_id = $1`, [u.id]); if (t.n > 3000 || t.size > 5e6) throw new Bad(413, 'Your account is full'); await q(`insert into saves (user_id, key, value) select $1, k, v from unnest($2::text[], $3::text[]) as x(k, v) on conflict (user_id, key) do update set value = excluded.value, at = now()`, [u.id, put.map(e => e[0]), put.map(e => e[1])]); }
    json(res, 200, { ok: true });
  },
});
