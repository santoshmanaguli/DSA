{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CL = ['1', 'log n', 'n', 'n log n', 'n²', '2ⁿ', 'n!'], PAL = ['#6fb7ff', '#ffc24b', '#7fe0a8', '#ff9ec7', '#c8b0ff', '#5fdcd8', '#ffab80', '#d6e36b'];
const col = id => PAL[(id - 1) % PAL.length], hex = DSA.hex;
const START = `class Solution {
    public int maxProfit(int[] prices) {
        int cheapest = prices[0], best = 0;
        for (int price : prices) {
            cheapest = Math.min(cheapest, price);
            best = Math.max(best, price - cheapest);
        }
        return best;
    }
}

class Main {
    public static void main(String[] args) {
        int[] prices = {7, 1, 5, 3, 6, 4};
        System.out.println(new Solution().maxProfit(prices));
    }
}
`;
const MINE = { id: 'my-code', title: 'My code', time: null }; MINE.ways = [MINE];
const LANG = { java: 'Java', js: 'JavaScript', ts: 'TypeScript', cs: 'C#' }, OLD = { fib: 'fib-memo', 'two-sum-brute': 'two-sum' };
const MEMO = { java: '', js: 'Memory is drawn the way Java stores it, because browsers hide theirs. The stack, the heap and the references work the same way in JavaScript. Exact sizes and the inside of a Map differ.', cs: 'Memory is drawn the way Java stores it. C# works the same way, with other sizes: on 64-bit .NET an object has 16 bytes of overhead and a reference takes 8 bytes.' }; MEMO.ts = MEMO.js.replace('in JavaScript', 'in TypeScript, which runs as JavaScript');
const KEY = 'dsa-memory-lab'; let store = {}; try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
store.edits = store.edits || {}; store.done = (store.done || []).filter(id => LESSONS.some(l => l.id === id)); const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } };
let L = LESSONS[0], C = L.ways[0], wi = 0, rows = [], src = '', cls = null, R = { steps: [] }, S = 0, timer = 0, editing = false, idx = {}, asking = false, verdict = '', score = [0, 0], labT = 0;

const lead = s => { if (!s || !s.startsWith('O(')) return null; let d = 0; for (let i = 1; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')' && !--d) return s.slice(0, i + 1); } }, bigT = l => l.big ? `O(${l.big})` : lead(l.timeNote) || `O(${l.time})`, bigS = l => lead(l.spaceNote) || `O(${l.space})`;
const byId = i0 => { const id = OLD[i0] || i0; return id === MINE.id ? MINE : LESSONS.find(l => l.id === id); };
const base = () => C === MINE ? START : C.src, ekey = () => C.id || L.id + '~' + C.name;

/* ---- lessons ---- */
const okId = l => store.done.includes(l.id), chip = l => `<button data-l="${l.id}" aria-pressed="${l === L}">${okId(l) ? '✓ ' : ''}${esc(l.title)}</button>`;
function nav(tab) {
  const road = store.mode !== 'growth', q = $('find').value.trim().toLowerCase(); $('scale').className = 'scale' + (road ? ' road' : ''); $('mode').textContent = road ? 'Sort by Big O' : 'Sort by roadmap';
  if (road) { let g = tab ?? ROAD.findIndex(r => r.ids.includes(L.id)); $('scale').innerHTML = ROAD.map((r, i) => `<button data-g="${i}" aria-pressed="${i === g}">${esc(r.name)}</button>`).join(''); $('chips').innerHTML = (ROAD[g]?.ids || []).map(byId).map(chip).join(''); }
  else { const c = tab ?? L.time; $('scale').innerHTML = CL.map(x => `<button data-c="${x}" aria-pressed="${x === c}">O(${x})</button>`).join(''); $('chips').innerHTML = LESSONS.filter(l => l.time === c).map(chip).join(''); }
  if (q) { const f = LESSONS.filter(l => l.title.toLowerCase().includes(q)); $('chips').innerHTML = f.map(chip).join('') || '<span class="soft">No problem with that name. Paste your own code to trace it.</span>'; }
  $('prog').textContent = `${store.done.length} of ${LESSONS.length} marked as solved in this browser`;
  const s = $('scale').querySelector('[aria-pressed=true]'), c = $('chips').querySelector('[aria-pressed=true]'); if (s) $('scale').scrollLeft = s.offsetLeft - 60; if (c) $('chips').scrollLeft = c.offsetLeft - 60;
}
function open(l, push, k = 0) {
  const same = l === L && started; stop(); L = l; wi = Math.min(k, l.ways.length - 1); C = l.ways[wi]; started = true; src = store.edits[ekey()] ?? base(); store.last = l.id; save(); score = [0, 0]; verdict = '';
  if (push) { try { history.replaceState(null, '', '#' + l.id); } catch (e) { location.hash = l.id; } }
  if (!same) nav(); if (l === MINE) $('chips').innerHTML = '<span class="soft">Paste any Java answer from LeetCode. If it has no main method, one is added with sample input. Then read it in any of the four languages.</span>';
  $('title').textContent = l.title; $('mine').setAttribute('aria-pressed', l === MINE);
  $('big').innerHTML = C.time ? `<span>Time ${bigT(C)}${C.per ? ' ' + C.per : ''}</span><span>Space ${bigS(C)}</span>` : '';
  $('solved').hidden = l === MINE; mark(); $('lc').hidden = !l.lc; if (l.lc) $('lc').href = `https://leetcode.com/problems/${l.lc}/`; showEdit(false); ladder(same); compile(); why();
}
let started = false;
function ladder(same) {
  $('ways').hidden = L === MINE; if (L === MINE) return;
  if (!same) $('steps').innerHTML = L.ways.map((w, i) => `<button data-w="${i}"><b>${i + 1}. ${esc(w.name)}</b><span>${bigT(w)}${i === L.best ? ', best' : ''}</span></button>`).join('');
  [...$('steps').children].forEach((b, i) => b.setAttribute('aria-pressed', i === wi)); const on = $('steps').children[wi]; $('steps').scrollLeft = on.offsetLeft - 60;
  $('note').textContent = C.note || L.idea;
}
function mark() { const d = okId(L); $('solved').textContent = d ? '✓ Solved' : 'Mark as solved'; $('solved').setAttribute('aria-pressed', d); }
function compile() {
  rows = src.replace(/\s+$/, '').split('\n').map((t, i) => ({ t, l: [i + 1] })); let lang = store.lang || 'java', warn = '';
  try { cls = DSA.parse(src); idx = DSA.indexVars(cls); if (lang !== 'java') try { rows = DSA.translate(cls, lang); const b = lang === 'ts' && src === C.src && BANGS[L.id + '_' + wi]; if (b) rows = rows.map((x, i) => { let t = x.t; b.filter(q => q[0] === i).map(q => q[1]).sort((p, q) => q - p).forEach(p => { t = t.slice(0, p) + '!' + t.slice(p); }); return { ...x, t }; }); } catch (e) { warn = `This code cannot be shown in ${LANG[lang]} yet, so it is shown in Java. ${e.message}.`; lang = 'java'; cls = DSA.parse(src); }
    $('memo').textContent = MEMO[lang]; $('memo').hidden = !MEMO[lang]; R = DSA.run(cls, { trace: true, maxSteps: 9000 }); } catch (e) { if (!(e instanceof DSA.Unsupported)) console.error(e); fail(e.message, e.line); lab(); return false; }
  $('err').hidden = !warn; $('err').textContent = warn;
  if (R.error && R.error.type === 'unsupported') { fail(R.error.msg, R.error.line); }
  else if (R.error && R.error.type === 'limit') { $('err').hidden = false; $('err').textContent = R.error.msg === 'steps' ? 'Stopped after 9,000 steps. Use a smaller input to see the end, or check for a loop that never finishes.' : 'Stopped: this input needs too much work or memory. Use a smaller one.'; }
  if (!R.steps.length) { lab(); return false; }
  paint(); S = 0; $('seek').max = R.steps.length - 1; asking = false; const f = R.steps.findIndex(s => s.kind === 'call' && s.frames.length > 1 && !s.frames[s.frames.length - 1].name.startsWith('new ')); go(Math.max(0, f)); lab(); return true;
}
function fail(m, line) { $('err').hidden = false; $('err').textContent = (line ? `Line ${line}: ` : '') + m + '.'; if (!editing) showEdit(true); }
function showEdit(on) {
  editing = on; $('ed').hidden = !on; $('code').hidden = on; $('run').hidden = !on; $('edit').textContent = on ? 'Cancel' : (store.lang || 'java') === 'java' ? 'Edit code' : 'Edit in Java'; $('copy').hidden = on; $('hint').hidden = on;
  $('reset').hidden = !on && store.edits[ekey()] == null; if (on) $('ed').value = src;
}
/* ---- code panel ---- */
const KW = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(\d[\w.]*)\b|\b(static|public|private|final|class|int|long|double|boolean|char|void|new|return|if|else|for|while|do|break|continue|null|true|false|this|switch|case|default|throw|function|const|let|of|in|constructor|bool|string|number|foreach|using|private|out)\b/g;
const hl = s => { let o = '', p = 0; s.replace(KW, (m, c, q, n, k, i) => { o += esc(s.slice(p, i)) + `<span class="${c ? 'cm' : q ? 'st' : n ? 'nu' : 'kw'}">${esc(m)}</span>`; p = i + m.length; }); return o + esc(s.slice(p)); };
function paint() { $('code').innerHTML = rows.map((r, i) => `<div><i>${i + 1}</i><u></u><span>${hl(r.t) || ' '}</span></div>`).join(''); }

/* ---- memory drawing ---- */
const val = (v, o) => !v || v.k === 'unset' ? '<span class="nul">empty</span>' : v.k === 'null' ? '<span class="nul">null</span>' : v.k === 'ref' ? `<span class="ref" style="--c:${col(v.id)}" data-r="${v.id}">${o[v.id] ? hex(o[v.id].addr) : 'view'}</span>` : v.k === 'str' ? esc(JSON.stringify(v.s)) : v.k === 'char' ? `'${esc(v.s)}'` : esc(v.s);
const POINT = /^(lo|hi|low|high|left|right|l|r|i|j|k|start|end|mid|slow|fast|read|write|pivot)$/;
function pointers(name, st, len, only) {
  const f = st.frames[st.frames.length - 1]; if (!f || !name) return {}; const known = idx[f.m]?.[name] || new Set(), out = {};
  for (const v of f.vars) if (v.v.k === 'int' && (known.has(v.n) || (only && POINT.test(v.n)))) { const n = +v.v.s; if (n >= 0 && n < len) (out[n] = out[n] || []).push(v.n); } return out;
}
function cells(o, all, tch, pt = {}, lbl = i => i) {
  const M = 48, n = o.cells.length; return `<div class="cells">${o.cells.slice(0, M).map((c, i) => `<div class="cell ${tch[o.id + ':' + i] || ''}"><s>${lbl(i)}</s><b>${val(c, all)}</b>${pt[i] ? `<em>▲${esc(pt[i].join(' '))}</em>` : ''}</div>`).join('')}${n > M ? `<span class="nul">… ${n - M} more</span>` : ''}${n ? '' : '<span class="nul">no items</span>'}</div>`;
}
function nodeClass(t) { const c = cls && cls[t]; if (!c) return false; const has = x => x.name === t || (x.args || []).some(has); return c.fields.some(f => !f.isStatic && has(f.type)); }
function drawNodes(t, ns, all, st, tch) {
  const ids = new Set(ns.map(n => n.id)), E = [];
  for (const n of ns) for (const f of n.fields) { const x = f.v.k === 'ref' && all[f.v.id]; if (!x) continue; if (ids.has(x.id)) E.push([n.id, x.id, f.n]); else if (x.cells) x.cells.forEach((c, i) => c.k === 'ref' && ids.has(c.id) && E.push([n.id, c.id, x.cells.length === 26 ? String.fromCharCode(97 + i) : i])); else if (x.ents) x.ents.forEach(e => e.v.k === 'ref' && ids.has(e.v.id) && E.push([n.id, e.v.id, e.k.s])); }
  const back = l => /^(prev|parent|random)$/.test(l), kids = {}, inn = new Set(); for (const [a, b, l] of E) if (!back(l)) { (kids[a] = kids[a] || []).push([b, l]); inn.add(b); }
  const tree = cls[t].fields.filter(f => f.type.name === t && !back(f.name)).length > 1 || cls[t].fields.some(f => f.type.args.length || f.type.dims);
  const P = {}, W = 74; let x = 0, H = 1;
  if (tree) { const seen = new Set(), go = (id, d) => { if (seen.has(id)) return; seen.add(id); H = Math.max(H, d + 1); const k = kids[id] || [], lr = k.some(c => c[1] === 'left' || c[1] === 'right'); if (lr) { const l = k.find(c => c[1] === 'left'), r = k.find(c => c[1] === 'right'); if (l) go(l[0], d + 1); P[id] = [x++, d]; if (r) go(r[0], d + 1); } else { const s = x; k.forEach(c => go(c[0], d + 1)); if (x === s) x++; const kp = k.map(c => P[c[0]]).filter(q => q && q[1] === d + 1); P[id] = [kp.length ? (kp[0][0] + kp[kp.length - 1][0]) / 2 : s, d]; } }; ns.forEach(n => inn.has(n.id) || go(n.id, 0)); ns.forEach(n => P[n.id] || go(n.id, 0)); }
  else ns.forEach(n => P[n.id] = [x++, 0]);
  const X = id => 40 + P[id][0] * W, Y = id => 42 + P[id][1] * 78, vars = {}; const f = st.frames[st.frames.length - 1];
  if (f) { for (const v of [...f.vars, ...(f.self ? [{ n: 'this', v: f.self }] : [])]) if (v.v.k === 'ref' && ids.has(v.v.id)) (vars[v.v.id] = vars[v.v.id] || []).push(v.n); }
  const lines = E.map(([a, b, l]) => { const x1 = X(a), x2 = X(b), y1 = Y(a), y2 = Y(b), c = back(l) ? '#8b919a' : '#fff'; let d; if (y1 !== y2) d = `M${x1} ${y1 + 17}L${x2} ${y2 - 19}`; else if (a === b) d = `M${x1 + 8} ${y1 + 17}q14 24 -16 2`; else if (x2 - x1 === W && !back(l)) d = `M${x1 + 23} ${y1}L${x2 - 25} ${y2}`; else { const h = 24 + Math.min(20, Math.abs(x2 - x1) / 12); d = `M${x1} ${y1 + 17}C${x1} ${y1 + 17 + h} ${x2} ${y2 + 17 + h} ${x2} ${y2 + 20}`; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2" ${back(l) ? 'stroke-dasharray="4 4"' : ''} marker-end="url(#ah)"/>` + (y1 !== y2 && !/left|right/.test(l) ? `<text x="${(x1 + x2) / 2 + 12}" y="${(y1 + y2) / 2 + 4}" style="fill:#ff9466">${esc(l)}</text>` : ''); }).join('');
  const w = Math.max(1, x) * W + 10, h = 42 + (H - 1) * 78 + 72;
  return `<div class="draw"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t)} objects and their links"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>${lines}${ns.map(n => { const p = n.fields.filter(q => !['ref', 'null', 'boolean', 'unset'].includes(q.v.k)).slice(0, 2).map(q => q.v.s).join(':'); const flag = n.fields.find(q => q.v.k === 'boolean' && q.v.s === 'true'); return `<g opacity="${n.dead ? .4 : 1}"><rect x="${X(n.id) - 23}" y="${Y(n.id) - 17}" width="46" height="34" rx="6" fill="${tch['w' + n.id] ? '#8a2c02' : '#1d1f22'}" stroke="${col(n.id)}" stroke-width="${flag ? 5 : 2}"/><text x="${X(n.id)}" y="${Y(n.id) + 5}">${esc(p || (flag ? '✓' : '·'))}</text>${vars[n.id] ? `<text x="${X(n.id)}" y="${Y(n.id) - 23}" style="fill:#ff9466;font-size:13px">${esc(vars[n.id].join(','))}</text>` : ''}</g>`; }).join('')}</svg></div>`;
}
function heapHtml(st) {
  const all = {}, tch = {}; st.heap.forEach(o => all[o.id] = o); for (const t of st.touch) { const k = t.id + ':' + t.i; if (tch[k] !== 'w') tch[k] = t.w ? 'w' : 'r'; if (t.w) tch['w' + t.id] = 1; }
  const f = st.frames[st.frames.length - 1], names = {}; if (f) for (const v of f.vars) if (v.v.k === 'ref') (names[v.v.id] = names[v.v.id] || []).push(v.n); let html = '';
  if (f) for (const v of f.vars) if (v.v.k === 'str' && idx[f.m]?.[v.n] && v.v.s.length) html += `<div class="ob" style="--c:#a2a8b0"><header>${esc(v.n)} <span>String, ${v.v.s.length} characters</span></header>${cells({ id: 0, cells: [...v.v.s].map(s => ({ k: 'x', s })) }, all, {}, pointers(v.n, st, v.v.s.length, true))}</div>`;
  const inner = new Set(), nodes = {};
  for (const o of st.heap) { if (o.cells && o.kind === 'arr') { const k = o.cells.filter(c => c.k === 'ref'); if (k.length && k.every(c => all[c.id]?.kind === 'arr')) { o.rows = 1; k.forEach(c => inner.add(c.id)); } } if (o.kind === 'obj' && nodeClass(o.title)) (nodes[o.title] = nodes[o.title] || []).push(o); }
  for (const t in nodes) if (nodes[t].length <= 60) html += drawNodes(t, nodes[t], all, st, tch);
  const one = st.heap.filter(o => o.kind === 'arr').length === 1; let shown = 0;
  for (const o of st.heap) {
    if (inner.has(o.id) && !(names[o.id] && !st.heap.some(p => p.rows && !p.dead && p.cells.some(c => c.id === o.id)))) continue; if (++shown > 40) continue;
    const nm = names[o.id]; let b = '', info = `${o.size} bytes`;
    if (o.kind === 'arr') { if (o.rows) b = o.cells.map((c, i) => c.k === 'ref' ? `<div class="row"><span class="ad" style="--c:${col(c.id)}">[${i}]</span>${cells(all[c.id], all, tch, nm ? pointers(nm[0] + '[]', st, all[c.id].cells.length) : {})}</div>` : `<div class="nul">[${i}] null</div>`).join(''); else b = cells(o, all, tch, nm ? nm.reduce((p, n) => Object.assign(p, pointers(n, st, o.cells.length, one)), {}) : {}); }
    else if (o.kind === 'obj') b = `<div class="fds">${o.fields.map(q => `<span class="fd ${tch[o.id + ':' + q.n] || ''}"><small>${esc(q.n)}</small> ${val(q.v, all)}</span>`).join('') || '<span class="nul">no fields</span>'}</div>`;
    else if (o.ents) { const G = new Map(); o.ents.forEach(e => { const k = e.b == null || o.mt === 'tree' ? e.ks : e.b; if (!G.has(k)) G.set(k, []); G.get(k).push(e); }); info += o.mt === 'tree' ? `, ${o.ents.length} sorted` : o.cap ? `, ${o.ents.length} in ${o.cap} buckets` : ', no table yet'; b = `<div class="fds">${[...G].slice(0, 40).map(([k, es]) => `<span class="fd ${es.map(e => tch[o.id + ':' + e.ks]).find(Boolean) || ''}">${o.mt === 'tree' ? '' : `<small>bucket ${k}:</small> `}${es.map(e => o.isSet ? val(e.k, all) : `${val(e.k, all)} → ${val(e.v, all)}`).join(', then ')}</span>`).join('') || '<span class="nul">empty</span>'}</div>`; }
    else if (o.kind === 'sb') { info += `, length ${o.s.length}`; b = `<div class="fds"><span class="fd">${esc(JSON.stringify(o.s))}</span></div>`; }
    else { const n = o.cells.length; info += o.cap ? `, ${n} of ${o.cap} slots used` : ''; b = cells(o, all, tch, nm ? nm.reduce((p, q) => Object.assign(p, pointers(q, st, n)), {}) : {}, i => o.kind === 'stack' ? (i === n - 1 ? 'top' : i) : o.kind === 'deque' ? (i === 0 ? 'front' : i === n - 1 ? 'back' : '·') : i); if (o.kind === 'pq' && n > 1) { for (let i = 0, w = 1; i < n && i < 31; i += w, w *= 2) b += `<div class="lv">${o.cells.slice(i, i + w).map(c => `<span>${val(c, all)}</span>`).join('')}</div>`; } }
    html += `<div class="ob${o.dead ? ' dead' : ''}" id="o${o.id}" style="--c:${col(o.id)}"><header>${nm ? esc(nm.join(', ')) + ' ' : ''}<span>${esc(o.title)}</span><span class="ad">${hex(o.addr)}</span><span>${o.dead ? 'garbage, ' : ''}${info}</span></header>${b}</div>`;
  }
  if (shown > 40) html += `<p class="nul">… ${shown - 40} more objects</p>`; if (st.collected) html += `<p class="nul">${st.collected} older garbage objects already collected</p>`; return html || '<p class="nul">Empty. Nothing has been created with “new” yet.</p>';
}
function stackHtml(st) {
  const ln = n => { const i = rows.findIndex(r => r.l.includes(n)); return i < 0 ? '' : `line ${i + 1}`; };
  const all = {}; st.heap.forEach(o => all[o.id] = o); const F = [...st.frames].reverse(), M = 7, w = new Set(st.wrote);
  return F.slice(0, M).map((f, i) => { const d = F.length - 1 - i; return `<div class="fr${i ? '' : ' cur'}"><header>${esc(f.name)}<span>${ln(f.line)}</span></header>${f.self ? `<div class="v"><span>this</span><span>${val(f.self, all)}</span></div>` : ''}${f.vars.filter(v => !(v.n === 'args' && f.m === 'main')).map(v => `<div class="v${w.has(d + ':' + v.n) ? ' new' : ''}"><span>${esc(v.n)} <small>${esc(v.t.replace(/<.*>/, ''))}</small></span><span>${val(v.v, all)}</span></div>`).join('')}${f.ret ? `<div class="v new"><span>returns</span><span>${val(f.ret, all)}</span></div>` : ''}</div>`; }).join('') + (F.length > M ? `<p class="nul">… ${F.length - M} more frames below</p>` : '') + (st.statics.length ? `<div class="fr"><header>static fields<span>shared</span></header>${st.statics.map(v => `<div class="v"><span>${esc(v.n)}</span><span>${val(v.v, all)}</span></div>`).join('')}</div>` : '');
}
function wires() {
  const s = $('stage').getBoundingClientRect(); let h = '';
  if (s.width > 540 && innerWidth > 560) document.querySelectorAll('#stack .fr.cur .ref').forEach(r => { const t = $('o' + r.dataset.r); if (!t) return; const a = r.getBoundingClientRect(), b = t.getBoundingClientRect(), x1 = a.right - s.left + 3, y1 = a.top + a.height / 2 - s.top, x2 = b.left - s.left - 2, y2 = b.top + 17 - s.top; h += `<path d="M${x1} ${y1}C${x1 + 22} ${y1} ${x2 - 22} ${y2} ${x2} ${y2}" fill="none" stroke="${col(+r.dataset.r)}" stroke-width="2"/><circle cx="${x2}" cy="${y2}" r="4" fill="${col(+r.dataset.r)}"/>`; });
  $('wires').innerHTML = h;
}
/* ---- stepping ---- */
function go(n) {
  const st = R.steps[S = Math.max(0, Math.min(R.steps.length - 1, n))]; if (!st) return; asking = false;
  const top = Math.max(1, ...Object.values(st.hit)), wait = new Set(st.frames.slice(0, -1).map(f => f.line));
  let at = rows.findIndex(r => r.l.includes(st.line)); if (at < 0) rows.forEach((r, i) => { if (r.l.length && Math.min(...r.l) <= st.line) at = i; });
  [...$('code').children].forEach((d, i) => { const h = Math.max(0, ...rows[i].l.map(l => st.hit[l] || 0)); d.className = i === at ? 'on' : rows[i].l.some(l => wait.has(l)) ? 'wait' : ''; d.children[1].textContent = h ? '×' + h : ''; d.children[1].style.setProperty('--h', (h ? h / top * 100 : 0) + '%'); });
  const e = $('code').children[at]; if (e) { const c = $('code'); if (e.offsetTop < c.scrollTop + 30 || e.offsetTop > c.scrollTop + c.clientHeight - 60) c.scrollTop = e.offsetTop - c.clientHeight / 2; }
  const seen = new Set(), notes = st.notes.filter(x => !seen.has(x.t) && seen.add(x.t)).slice(-6);
  $('now').innerHTML = (verdict ? `<p><b>${verdict}</b></p>` : '') + `<p><b>Line ${at + 1}.</b> ${notes.length ? esc(notes[0].t) : 'Done. Nothing in memory changed.'}</p>${notes[0]?.m ? `<div class="m">${esc(notes[0].m)}</div>` : ''}` + notes.slice(1).map(x => `<p>${esc(x.t)}</p>${x.m ? `<div class="m">${esc(x.m)}</div>` : ''}`).join(''); verdict = '';
  $('read').innerHTML = [[st.ops, 'steps of work'], [st.frames.length, st.frames.length === 1 ? 'stack frame' : 'stack frames'], [st.bytes, 'heap bytes in use'], [st.gone + st.collected, 'garbage objects']].map(([a, b]) => `<div><b>${a.toLocaleString('en-IN')}</b>${b}</div>`).join('');
  $('stack').innerHTML = stackHtml(st); $('heap').innerHTML = heapHtml(st);
  const o = R.out.slice(0, st.out).join(''); $('out').innerHTML = '<span>Printed output</span>\n' + (esc(o) || '<span>nothing yet</span>');
  $('seek').value = S; $('seek').setAttribute('aria-valuetext', `Step ${S + 1} of ${R.steps.length}`); $('pos').textContent = `${S + 1} / ${R.steps.length}`; $('prev').disabled = $('first').disabled = !S; $('next').disabled = $('last').disabled = $('over').disabled = S === R.steps.length - 1; wires();
}
function fwd() {
  if (asking) return; const n = R.steps[S + 1]; if (!n) return stop();
  if ($('quiz').checked && n.kind === 'cond') { asking = true; stop(); const at = rows.findIndex(r => r.l.includes(n.line)); [...$('code').children].forEach((d, i) => d.className = i === at ? 'on' : ''); $('now').innerHTML = `<p><b>Your turn. Line ${at + 1}:</b> will <code>${esc(n.csrc)}</code> be true? Use the values below.</p><div><button data-a="true">True</button><button data-a="false">False</button></div>${score[1] ? `<p>${score[0]} of ${score[1]} correct so far</p>` : ''}`; return; }
  go(S + 1); if (S === R.steps.length - 1) stop();
}
function stop() { clearInterval(timer); timer = 0; $('play').textContent = 'Play'; }
function play() { if (timer) return stop(); if (S >= R.steps.length - 1) go(0); $('play').textContent = 'Pause'; timer = setInterval(fwd, +$('speed').value); }
function over() { const d = R.steps[S].frames.length; let i = S + 1; while (i < R.steps.length - 1 && R.steps[i].frames.length >= d) i++; go(i); }

/* ---- growth lab ---- */
const WIDE = [2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32, 48, 64, 96, 128, 192, 256, 384, 512];
const fit2 = (t, P) => { const f = DSA.fitTo(t, P); if (t !== '2ⁿ') return f; const g = DSA.fitTo('1.6ⁿ', P); return g.err < f.err * .7 ? g : f; };
/* the same problem, every solution, one input size */
function bars(id) {
  if (L.ways.length < 2) return; const n = Math.min(64, ...L.ways.map(w => w.ns[w.ns.length - 1])); const v = L.ways.map(w => { const r = DSA.run(DSA.withMain(DSA.parse(w.src), w.bench), { N: n, maxDepth: 1000 }); return r.ok ? r.opsUsed : 0; }), m = Math.max(...v); if (id !== C) return;
  $('bars').innerHTML = `<h3>All solutions at n = ${n}, in steps of work</h3>` + L.ways.map((w, i) => `<div class="${i === wi ? 'on' : ''}"><span>${esc(w.name)}</span><i style="width:${Math.max(.6, v[i] / m * 100)}%"></i><span>${v[i].toLocaleString('en-IN')}</span></div>`).join('') + '<p class="soft">Each solution gets an input that is hard for it, so compare the scale, not the exact counts.</p>';
}
function lab() {
  clearTimeout(labT); const id = C; $('charts').innerHTML = ''; $('bars').innerHTML = ''; const own = L === MINE || (store.edits[ekey()] != null && src !== C.src);
  if (own && !/\bN\b/.test(src)) { $('labp').innerHTML = 'To measure your own code, use <code>N</code> as the input size in main. For example: <code>int[] a = new int[N];</code> then press Run. The page runs it at many sizes and tells you which growth curve it matches. The last method that main calls is the one measured.'; return; }
  if (!cls) return; $('labp').textContent = 'Running the code at several sizes…';
  labT = setTimeout(() => {
    const pts = [], t0 = performance.now(); let c2; try { c2 = own ? cls : DSA.withMain(cls, C.bench); } catch (e) { return; }
    for (const n of own ? WIDE : C.ns) { const r = DSA.run(c2, { N: n, maxDepth: 1000, maxOps: own ? 4e5 : 1.5e6 }); if (!r.ok) { if (r.error.type !== 'limit' && !pts.length) { $('labp').textContent = `Could not measure at N = ${n}: ${r.error.msg}.`; return; } break; } pts.push({ n, t: r.opsUsed, s: r.extra }); if (own && (r.opsUsed > 1.5e5 || performance.now() - t0 > 700)) break; }
    if (id !== C) return; if (pts.length < 4) { $('labp').textContent = 'The work grows too fast to measure at four sizes. That is usually O(2ⁿ) or O(n!).'; return; }
    const T = pts.map(p => ({ n: p.n, y: p.t })), M = pts.map(p => ({ n: p.n, y: p.s })), a = own || C.fit ? DSA.bestFit(T) : fit2(C.labT || C.time, T), b = own || C.fit ? DSA.bestFit(M) : DSA.fitTo(C.lab || C.space, M);
    $('labp').textContent = own ? `Your code ran at ${pts.length} sizes. Closest match: time O(${a.name}), extra space O(${b.name}). This is a measurement for this input, not a proof. A different input can be worse.` : `The code just ran at ${pts.length} input sizes, using a hard case. Dots are counted, not theoretical. ${C.fit ? 'The line is the closest curve for this range, so it can differ from the formal limit.' : `The line is the O(${a.name}) curve.`}`;
    $('charts').innerHTML = `<div><h3>Time: steps of work, O(${a.name})</h3><svg id="c1" role="img" aria-label="Steps of work against n"></svg></div><div><h3>Space: extra bytes at the peak, O(${b.name})</h3><svg id="c2" role="img" aria-label="Extra bytes against n"></svg></div>`; chartData = [[T, a, 'c1'], [M, b, 'c2']]; charts(); if (!own) bars(id);
  }, 60);
}
let chartData = [];
function charts() { for (const [p, f, id] of chartData) { const s = $(id); if (!s) continue; const W = s.clientWidth, H = 250, l = 4, r = 34, t = 26, b = 28, mx = p[p.length - 1].n, my = Math.max(...p.map(q => q.y), 1) * 1.05, X = n => l + n / mx * (W - l - r), Y = y => H - b - Math.max(0, y) / my * (H - t - b); let d = ''; for (let i = 0; i <= 80; i++) { const n = p[0].n + (mx - p[0].n) * i / 80; let y = f.at(n); if (f.name === 'n!') { const k = Math.floor(n), u = f.at(k), v = f.at(k + 1); y = u * (Math.max(1e-9, v / Math.max(1, u)) ** (n - k)); } d += (i ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(Math.min(y, my)).toFixed(1); } const z = p[p.length - 1], k = p[0], fm = v => v.toLocaleString('en-IN');
  s.innerHTML = `<path d="M${l} ${H - b}H${W - r}" stroke="var(--ink)"/><path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2"/>${p.map(q => `<circle cx="${X(q.n)}" cy="${Y(q.y)}" r="5.5" fill="#ff4f00" stroke="var(--card)" stroke-width="1.5"><title>n = ${q.n}: ${fm(q.y)}</title></circle>`).join('')}<text x="${X(z.n) + 8}" y="${Y(z.y) - 12}" text-anchor="end">${fm(z.y)}</text>${k.y !== z.y ? `<text x="${X(k.n) + 11}" y="${Math.min(Y(k.y) + 5, H - b - 7)}">${fm(k.y)}</text>` : ''}<text x="${X(k.n)}" y="${H - 8}">${X(k.n) < 40 ? 'n = ' : ''}${k.n}</text><text x="${X(z.n)}" y="${H - 8}" text-anchor="end">n = ${fm(z.n)}</text>`; } }
/* ---- explanations ---- */
const LIM = [['1', 'any size', 100], ['log n', 'any size', 100], ['n', '10 crore', 80], ['n log n', '45 lakh', 66], ['n²', '10,000', 40], ['n³', '464', 27], ['2ⁿ', '26', 14], ['n!', '11', 10]];
const GROW = { '1': 'The work does not depend on the input size.', 'log n': 'Each step throws away half of what is left.', n: 'Each item is handled a fixed number of times.', 'n log n': 'Sorting costs n log n, and the rest is smaller.', 'n²': 'For each item, the code goes through the items again. Double the input and the work grows four times.', 'n³': 'Three levels of repeated work. Double the input and the work grows eight times.', '2ⁿ': 'Each step can branch in two or more ways, so every extra item multiplies the work.', 'n!': 'n choices, then n − 1, then n − 2. It explodes after about 11 items.' };
const ROOM = { '1': 'Only a few variables, whatever the input size.', 'log n': 'One stack frame for each halving.', n: 'The extra memory, on the heap or in stack frames, grows with the input.', 'n²': 'A full table with a row and a column for each item.', '2ⁿ': 'The output itself has about 2ⁿ entries.', 'n!': 'The output itself has n! entries.' };
function why() {
  $('lim').innerHTML = LIM.map(([c, t, w]) => `<div class="${c === C.time ? 'on' : ''}"><span>O(${c})</span><i style="width:${w}%"></i><span>${t}</span></div>`).join('');
  $('why').hidden = L === MINE; if (L === MINE) return; const seq = ROAD.flatMap(r => r.ids), nx = byId(seq[seq.indexOf(L.id) + 1]), v = L.vs && byId(L.vs), c = (h, t) => `<div><h3>${h}</h3><p>${esc(t)}</p></div>`;
  const main = !!C.id, nw = L.ways[wi + 1], pre = (w, x) => (w ? w + '. ' : '') + (x || '');
  $('why').innerHTML = `<h2>${esc(C.name)}: why it works and what it costs</h2><div class="cols" style="margin-top:16px">${c('The idea', main ? L.idea : C.note)}${main || C.timeNote ? c(`Time: ${bigT(C)}`, pre(C.timeNote, main ? L.why : '')) : c(`Time: ${bigT(C)}`, GROW[C.time])}${main || C.spaceNote ? c(`Space: ${bigS(C)}`, pre(C.spaceNote, main ? L.mem : '')) : c(`Space: ${bigS(C)}`, ROOM[C.space])}${main ? c('Common mistake', L.trap) : ''}${nw ? `<div><h3>Next solution</h3><button data-w="${wi + 1}">${esc(nw.name)}, ${bigT(nw)}</button></div>` : ''}${L.practice ? `<div><h3>Practise next</h3><p>${L.practice.map(esc).join(', ')}</p></div>` : ''}${!nw && nx ? `<div><h3>Next problem</h3><button data-l="${nx.id}">${esc(nx.title)}</button></div>` : ''}${v ? `<div><h3>Compare</h3><button data-l="${v.id}">${esc(v.title)}</button></div>` : ''}</div><div class="real"><h2>Where this runs in real life</h2><div class="cols">${L.real.map(r => c(esc(r[0]), r[1])).join('')}</div></div>`;
}
/* ---- events ---- */
addEventListener('click', e => { const b = e.target.closest('button'), r = e.target.closest('.ref'); if (r) { const t = $('o' + r.dataset.r); if (t) t.scrollIntoView({ block: 'nearest' }); } if (!b) return; if (b.dataset.l) { $('find').value = ''; open(byId(b.dataset.l), 1); if (b.closest('#why')) $('work').scrollIntoView(); } if (b.dataset.c || b.dataset.g) { $('find').value = ''; nav(b.dataset.c || +b.dataset.g); } if (b.dataset.w) { open(L, 0, +b.dataset.w); if (b.closest('#why')) $('work').scrollIntoView(); } if (b.dataset.g2) { const k = b.dataset.g2; store.lang = k; save(); langs(); const at = S; showEdit(false); if (compile()) go(at); } if (b.dataset.a) { const n = R.steps[S + 1], ok = String(n.cond) === b.dataset.a; score[1]++; if (ok) score[0]++; verdict = ok ? 'Correct.' : `Not this time. It is ${n.cond}.`; go(S + 1); $('next').focus({ preventScroll: true }); } });
$('mode').onclick = () => { store.mode = store.mode === 'growth' ? 'road' : 'growth'; save(); nav(); };
$('find').oninput = () => nav();
$('solved').onclick = () => { store.done = okId(L) ? store.done.filter(i => i !== L.id) : [...store.done, L.id]; save(); mark(); nav(); };
$('mine').onclick = () => { open(MINE, 1); showEdit(true); };
$('edit').onclick = () => { stop(); $('err').hidden = true; showEdit(!editing); };
const langs = () => { $('langs').innerHTML = Object.entries(LANG).map(([k, t]) => `<button data-g2="${k}" aria-pressed="${k === (store.lang || 'java')}">${t}</button>`).join(''); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(rows.map(r => r.t).join('\n') + '\n'); $('copy').textContent = 'Copied'; } catch (e) { $('copy').textContent = 'Could not copy'; } setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500); };
const runEd = () => { let s = $('ed').value; try { s = DSA.addMain(s); } catch (e) { fail(e.message, e.line); return; } src = s; store.edits[ekey()] = s; delete store.draft; save(); $('ed').value = s; if (compile()) { if (!R.error || R.error.type !== 'unsupported') showEdit(false); } };
$('run').onclick = runEd; $('reset').onclick = () => { delete store.edits[ekey()]; save(); open(L, 0, wi); };
$('ed').oninput = () => { store.draft = [ekey(), $('ed').value]; save(); };
$('ed').onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runEd(); } };
$('next').onclick = () => { stop(); fwd(); }; $('prev').onclick = () => { stop(); go(S - 1); }; $('first').onclick = () => { stop(); go(0); }; $('last').onclick = () => { stop(); go(R.steps.length - 1); }; $('play').onclick = play; $('over').onclick = () => { stop(); over(); };
$('seek').oninput = e => { stop(); go(+e.target.value); }; $('speed').onchange = () => { if (timer) { stop(); play(); } };
addEventListener('keydown', e => { if (/TEXTAREA|SELECT|INPUT|BUTTON/.test(e.target.tagName) && !(e.target.tagName === 'BUTTON' && e.key.startsWith('Arrow'))) return; if (e.key === 'ArrowRight') { e.preventDefault(); stop(); fwd(); } if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(S - 1); } if (e.key === ' ') { e.preventDefault(); play(); } });
const hi = on => e => { const r = e.target.closest?.('.ref'); if (r) $('o' + r.dataset.r)?.classList.toggle('hi', on); }; $('stage').addEventListener('mouseover', hi(true)); $('stage').addEventListener('mouseout', hi(false));
const ro = new ResizeObserver(() => { wires(); charts(); }); ro.observe($('stage'));
addEventListener('hashchange', () => { const l = byId(location.hash.slice(1)); if (l && l !== L) open(l); });
if (document.fonts) document.fonts.ready.then(wires);
langs(); const d0 = store.draft; open(byId(location.hash.slice(1)) || byId(store.last) || byId('contains-duplicate'));
if (d0 && d0[0] === ekey() && d0[1] !== src) { showEdit(true); $('ed').value = d0[1]; }
}
