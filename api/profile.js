import { q, ready } from '../lib/db.js';
import { Bad, json, query, route } from '../lib/http.js';
import { practice } from '../lib/view.js';
/* the page that people share. A private page and a missing page give the same answer */
export default route({ GET: async (req, res) => {
  const h = (query(req).get('u') || '').toLowerCase(), u = ready() && /^[a-z0-9-]{1,40}$/.test(h) && (await q(`select * from users where handle = $1 and public`, [h]))[0]; if (!u) throw new Bad(404, 'There is no shared page with this name');
  json(res, 200, { user: { github: !!u.github_id, handle: u.handle, name: u.name, avatar: u.avatar, headline: u.headline, leetcode: u.leetcode, leetcodeOk: u.leetcode_ok }, ...await practice(u.id) }, 'no-store');
} });
