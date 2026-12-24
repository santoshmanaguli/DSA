export class Bad extends Error { constructor(status, message) { super(message); this.status = status; } }
export const json = (res, status, body, cache = 'no-store') => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', cache); res.end(JSON.stringify(body)); };
export const go = (res, to) => { res.statusCode = 302; res.setHeader('Location', to); res.setHeader('Cache-Control', 'no-store'); res.end(); };
export const query = req => new URL(req.url, 'http://x').searchParams;
export const cookies = req => Object.fromEntries((req.headers.cookie || '').split(/;\s*/).filter(Boolean).map(c => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; }));
const read = async req => { if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}; let s = ''; for await (const c of req) { s += c; if (s.length > 1e6) throw new Bad(413, 'Too much data'); } return JSON.parse(s || '{}'); };
/* wraps a set of handlers by method. Requests that change something must come from this same site */
export const route = methods => async (req, res) => {
  try {
    const f = methods[req.method]; if (!f) throw new Bad(405, 'Method not allowed');
    if (req.method !== 'GET') { let from = ''; try { from = new URL(req.headers.origin).host; } catch (e) { /* no origin */ } if (from !== req.headers.host) throw new Bad(403, 'This request came from another site'); let b; try { b = await read(req); } catch (e) { if (e instanceof Bad) throw e; throw new Bad(400, 'The data is not valid JSON'); } if (!b || typeof b !== 'object') throw new Bad(400, 'The data is not valid'); req.data = b; }
    await f(req, res);
  } catch (e) { if (!(e instanceof Bad)) console.error(req.method, req.url.split('?')[0], e); if (!res.headersSent) json(res, e instanceof Bad ? e.status : 500, { error: e instanceof Bad ? e.message : 'Something went wrong on the server. Try again' }); }
};
