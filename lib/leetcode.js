/* Reads a public LeetCode profile. LeetCode has no official API, so this uses the same address its own website uses. If LeetCode changes it, only this file needs an update. */
import { Bad } from './http.js';
export const NAME = /^[A-Za-z0-9_-]{1,40}$/;
const Q = `query p($u: String!, $a: Int, $b: Int) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $u) { username profile { ranking aboutMe } submitStatsGlobal { acSubmissionNum { difficulty count } } a: userCalendar(year: $a) { submissionCalendar } b: userCalendar(year: $b) { submissionCalendar } }
  recentAcSubmissionList(username: $u, limit: 15) { title titleSlug timestamp }
}`;
export async function profile(name) {
  if (!NAME.test(name || '')) throw new Bad(400, 'That does not look like a LeetCode username');
  const y = new Date().getUTCFullYear(); let r, d;
  try { r = await fetch('https://leetcode.com/graphql/', { method: 'POST', signal: AbortSignal.timeout(8000), headers: { 'Content-Type': 'application/json', Referer: `https://leetcode.com/u/${name}/`, 'User-Agent': 'Mozilla/5.0 (compatible; DSA-lab)' }, body: JSON.stringify({ query: Q, variables: { u: name, a: y, b: y - 1 } }) }); d = await r.json(); }
  catch (e) { console.error('leetcode', r && r.status, e.message); throw new Bad(502, 'LeetCode did not answer. Try again in a few minutes'); }
  if (!d.data) { console.error('leetcode', r.status, JSON.stringify(d.errors || d).slice(0, 300)); throw new Bad(502, 'LeetCode did not answer. Try again in a few minutes'); }
  const m = d.data.matchedUser; if (!m) throw new Bad(404, 'LeetCode has no public profile with that username');
  const by = l => Object.fromEntries((l || []).map(x => [x.difficulty.toLowerCase(), x.count])), days = {};
  for (const c of [m.b, m.a]) for (const [t, n] of Object.entries(JSON.parse(c?.submissionCalendar || '{}'))) days[new Date(t * 1000).toISOString().slice(0, 10)] = n;
  return { about: m.profile?.aboutMe || '', data: { username: m.username, ranking: m.profile?.ranking || null, solved: by(m.submitStatsGlobal?.acSubmissionNum), total: by(d.data.allQuestionsCount), days, recent: (d.data.recentAcSubmissionList || []).map(x => ({ title: x.title, slug: x.titleSlug, at: +x.timestamp })) } };
}
