import { q, ready } from '../lib/db.js';
import { Bad, json, route } from '../lib/http.js';
import { cleanHandle, codeHash, goodPassword, hash, limit, recovery, who } from '../lib/password.js';
import { start } from '../lib/session.js';
/* a new password with the recovery code. The code works once, and all old sessions end */
export default route({ POST: async (req, res) => {
  if (!ready()) throw new Bad(503, 'Accounts are not switched on yet'); const h = cleanHandle(req.data.handle), p = goodPassword(req.data.password); await limit('reset ' + who(req), 10, 15); await limit('reset ' + h.slice(0, 40), 20, 15);
  const code = recovery(), [u] = await q(`update users set pass = $3, recovery = $4 where handle = $1 and recovery = $2 returning id`, [h, codeHash(req.data.code), await hash(p), codeHash(code)]); if (!u) throw new Bad(401, 'The username or the recovery code is wrong');
  await q(`delete from sessions where user_id = $1`, [u.id]); await start(res, u.id); json(res, 200, { code });
} });
