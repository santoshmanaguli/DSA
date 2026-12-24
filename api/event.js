import { q } from '../lib/db.js';
import { Bad, json, route } from '../lib/http.js';
import { must } from '../lib/session.js';
import { today, zone } from '../lib/view.js';
import { LABS, TOPICS } from '../topics.js';
const IDS = new Set([...TOPICS, ...LABS].flatMap(t => t.list.map(l => l[0])));
/* one practice event. The server decides the date. Kinds: traced, coded, solved, unsolved, import */
export default route({ POST: async (req, res) => {
  const u = await must(req), { kind, lesson, lessons } = req.data, z = zone(req.data.tz) || u.tz;
  if (kind === 'import') { const l = [...new Set(Array.isArray(lessons) ? lessons : [])].filter(x => IDS.has(x)); if (l.length) await q(`insert into solved (user_id, lesson) select $1, unnest($2::text[]) on conflict do nothing`, [u.id, l]); return json(res, 200, { ok: true, added: l.length }); }
  if (!IDS.has(lesson) && !(lesson === 'my-code' && kind === 'coded')) throw new Bad(400, 'Unknown problem'); if (z !== u.tz) await q(`update users set tz = $2 where id = $1`, [u.id, z]); const day = today(z);
  if (kind === 'unsolved') { await q(`delete from solved where user_id = $1 and lesson = $2`, [u.id, lesson]); await q(`update activity set solved = false where user_id = $1 and lesson = $2 and day = $3`, [u.id, lesson, day]); return json(res, 200, { ok: true }); }
  if (!['traced', 'coded', 'solved'].includes(kind)) throw new Bad(400, 'Unknown kind of practice');
  await q(`insert into activity (user_id, day, lesson, traced, coded, solved) values ($1, $2, $3, $4, $5, $6) on conflict (user_id, day, lesson) do update set traced = activity.traced or excluded.traced, coded = activity.coded or excluded.coded, solved = activity.solved or excluded.solved`, [u.id, day, lesson, kind === 'traced', kind === 'coded', kind === 'solved']);
  if (kind === 'solved') await q(`insert into solved (user_id, lesson) values ($1, $2) on conflict do nothing`, [u.id, lesson]);
  json(res, 200, { ok: true, day });
} });
