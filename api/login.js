import { ready } from '../lib/db.js';
import { go, route } from '../lib/http.js';
import { cookie, token } from '../lib/session.js';
export default route({ GET: async (req, res) => {
  if (!ready()) return go(res, '/progress.html?error=off');
  const state = token(); res.setHeader('Set-Cookie', cookie('__Host-dsa-state', state, 600));
  /* no scope: GitHub shares only the public profile */
  go(res, 'https://github.com/login/oauth/authorize?' + new URLSearchParams({ client_id: process.env.GITHUB_CLIENT_ID, redirect_uri: `https://${req.headers.host}/api/callback`, state }));
} });
