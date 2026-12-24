import { json, route } from '../lib/http.js';
import { stop } from '../lib/session.js';
export default route({ POST: async (req, res) => { await stop(req, res); json(res, 200, { ok: true }); } });
