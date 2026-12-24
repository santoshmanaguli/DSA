import { q, ready } from '../lib/db.js';
import { Bad, json, route } from '../lib/http.js';
import { HANDLE, cleanHandle, codeHash, goodPassword, hash, limit, recovery, who } from '../lib/password.js';
import { start } from '../lib/session.js';
import { zone } from '../lib/view.js';
export default route({ POST: async (req, res) => {
  if (!ready()) throw new Bad(503, 'Accounts are not switched on yet'); const d = req.data, h = cleanHandle(d.handle), p = goodPassword(d.password);
  if (!HANDLE.test(h)) throw new Bad(400, 'Use 3 to 24 letters, numbers or dashes for the username'); if (p.toLowerCase() === h) throw new Bad(400, 'The password must not be your username');
  await limit('signup ' + who(req), 20, 60); const name = (typeof d.name === 'string' ? d.name.replace(/\s+/g, ' ').trim().slice(0, 80) : '') || h, code = recovery();
  const [u] = await q(`insert into users (handle, name, pass, recovery, tz) values ($1, $2, $3, $4, $5) on conflict (handle) do nothing returning id`, [h, name, await hash(p), codeHash(code), zone(d.tz) || 'Asia/Kolkata']); if (!u) throw new Bad(409, 'This username is taken');
  await start(res, u.id); json(res, 201, { code });
} });
