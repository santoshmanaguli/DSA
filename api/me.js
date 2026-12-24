import { github, q, ready } from '../lib/db.js';
import { Bad, json, route } from '../lib/http.js';
import { NAME } from '../lib/leetcode.js';
import { must, stop, user } from '../lib/session.js';
import { practice } from '../lib/view.js';
const own = u => ({ github: !!u.github_id, handle: u.handle, name: u.name, avatar: u.avatar, headline: u.headline, public: u.public, leetcode: u.leetcode, leetcodeOk: u.leetcode_ok });
export default route({
  GET: async (req, res) => { const u = await user(req); json(res, 200, u ? { ready: true, user: own(u), ...await practice(u.id) } : { ready: ready(), github: github(), user: null }); },
  PATCH: async (req, res) => {
    const u = await must(req), d = req.data, n = { headline: u.headline, public: u.public, leetcode: u.leetcode, ok: u.leetcode_ok };
    if ('headline' in d) { if (typeof d.headline !== 'string') throw new Bad(400, 'The headline must be text'); n.headline = d.headline.replace(/\s+/g, ' ').trim().slice(0, 120); }
    if ('public' in d) n.public = d.public === true;
    if ('leetcode' in d) { const v = d.leetcode || null; if (v && !NAME.test(v)) throw new Bad(400, 'That does not look like a LeetCode username'); if (v !== u.leetcode) { n.leetcode = v; n.ok = false; } }
    const [r] = await q(`update users set headline = $2, public = $3, leetcode = $4, leetcode_ok = $5, leetcode_code = case when $5 then leetcode_code else null end where id = $1 returning *`, [u.id, n.headline, n.public, n.leetcode, n.ok]); json(res, 200, { user: own(r) });
  },
  DELETE: async (req, res) => { const u = await must(req); await stop(req, res); await q(`delete from users where id = $1`, [u.id]); json(res, 200, { ok: true }); },
});
