import { randomBytes } from 'node:crypto';
import { q } from '../lib/db.js';
import { Bad, json, route } from '../lib/http.js';
import { profile } from '../lib/leetcode.js';
import { must } from '../lib/session.js';
/* proves that a LeetCode account belongs to the person: they put a short code in their LeetCode profile, and we read it back */
export default route({ POST: async (req, res) => {
  const u = await must(req); if (!u.leetcode) throw new Bad(400, 'Add your LeetCode username first');
  if (!req.data.check) { const code = u.leetcode_code || 'dsalab-' + randomBytes(4).toString('hex'); await q(`update users set leetcode_code = $2 where id = $1`, [u.id, code]); return json(res, 200, { code }); }
  if (!u.leetcode_code) throw new Bad(400, 'Get a code first'); if (!(await profile(u.leetcode)).about.includes(u.leetcode_code)) throw new Bad(409, 'The code is not in your LeetCode profile yet. Save it in the README part of your profile, wait a minute and try again');
  await q(`update users set leetcode_ok = true where id = $1`, [u.id]); json(res, 200, { ok: true });
} });
