import { q } from './db.js';
/* the practice data of one person: { '2026-12-24': [problems, solved that day] } */
export async function practice(id) {
  const a = await q(`select to_char(day, 'YYYY-MM-DD') as day, count(*)::int as n, count(*) filter (where solved)::int as s from activity where user_id = $1 and day > current_date - 400 group by day order by day`, [id]);
  const s = await q(`select lesson from solved where user_id = $1 order by at`, [id]); return { days: Object.fromEntries(a.map(x => [x.day, [x.n, x.s]])), solved: s.map(x => x.lesson) };
}
export const zone = z => { try { return typeof z === 'string' && z.length < 60 && Intl.DateTimeFormat('en', { timeZone: z }) && z; } catch (e) { return null; } };
export const today = z => new Date().toLocaleDateString('en-CA', { timeZone: z });
