/* Runs the growth lab away from the page, so measuring never blocks clicks or scrolling. */
importScripts('engine.js', 'csharp.js');
onmessage = e => { const { id, src, cs, bench, sizes, opt, own } = e.data, out = [], t0 = performance.now(); let err = null;
  try { const p = cs ? DSA.cs.parse(src) : DSA.parse(src), c = bench ? DSA.withMain(p, bench) : p; for (const N of sizes) { const r = DSA.run(c, { ...opt, N }); if (!r.ok) { err = { n: N, type: r.error.type, msg: r.error.msg }; break; } out.push({ n: N, t: r.opsUsed, s: r.extra }); if (own && (r.opsUsed > 1.5e5 || performance.now() - t0 > 900)) break; } } catch (x) { err = { n: sizes[0], type: 'x', msg: x.message }; }
  postMessage({ id, out, err }); };
