import { github, q, ready } from '../lib/db.js';
import { Bad, go, json, route } from '../lib/http.js';
import { cleanHandle, clear, limit, same, who } from '../lib/password.js';
import { cookie, start, token } from '../lib/session.js';
export default route({
  POST: async (req, res) => {
    if (!ready()) throw new Bad(503, 'Accounts are not switched on yet'); const h = cleanHandle(req.data.handle).slice(0, 40), p = req.data.password, me = `login ${h} ${who(req)}`;
    await limit(me, 8, 15); await limit('login ' + who(req), 60, 15); await limit('login name ' + h, 100, 15);
    const [u] = await q(`select id, pass from users where handle = $1`, [h]); if (!(typeof p === 'string' && p.length <= 200 && await same(p, u?.pass))) throw new Bad(401, 'The username or the password is wrong');
    await clear(me); await start(res, u.id); json(res, 200, { ok: true });
  },
  /* GitHub, if its keys are set. No scope: GitHub shares only the public profile */
  GET: async (req, res) => {
    if (!github()) return go(res, '/progress.html?error=off'); const state = token(); res.setHeader('Set-Cookie', cookie('__Host-dsa-state', state, 600));
    go(res, 'https://github.com/login/oauth/authorize?' + new URLSearchParams({ client_id: process.env.GITHUB_CLIENT_ID, redirect_uri: `https://${req.headers.host}/api/callback`, state }));
  },
});
