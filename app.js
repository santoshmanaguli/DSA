{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CL = ['1', 'log n', 'n', 'n log n', 'n²', '2ⁿ', 'n!'], PAL = ['var(--p1)', 'var(--p2)', 'var(--p3)', 'var(--p4)', 'var(--p5)', 'var(--p6)'];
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
const MEMO = { java: 'Sizes follow Java: a 64-bit HotSpot JVM. An object has a 12-byte header and a reference takes 4 bytes.', js: 'Sizes follow JavaScript in Node.js (64-bit V8). An object has a 24-byte header, every slot takes 8 bytes, and a Map keeps its entries in the order you added them.', cs: 'Sizes follow C# on 64-bit .NET 8. An object has 16 bytes of overhead, a reference takes 8 bytes, and a Dictionary keeps its entries in one array, with a second array of buckets.' }; MEMO.ts = MEMO.js.replace('JavaScript in', 'TypeScript, which runs as JavaScript in');
const lang = () => store.lang || 'java', OPT = { java: { model: 'java' }, js: { model: 'v8', lang: 'js' }, ts: { model: 'v8', lang: 'ts' }, cs: { model: 'net' } };
let syncOn = false, syncT = 0; const KEY = 'dsa-memory-lab'; let store = {}; try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
store.edits = store.edits || {}; store.done = (store.done || []).filter(id => LESSONS.some(l => l.id === id)); const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } if (syncOn) syncSoon(); };
let L = LESSONS[0], C = L.ways[0], wi = 0, rows = [], src = '', cls = null, R = { steps: [] }, S = 0, timer = 0, editing = false, idx = {}, asking = false, verdict = '', score = [0, 0], labT = 0;

const lead = s => { if (!s || !s.startsWith('O(')) return null; let d = 0; for (let i = 1; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')' && !--d) return s.slice(0, i + 1); } }, bigT = l => l.big ? `O(${l.big})` : lead(l.timeNote) || `O(${l.time})`, bigS = l => lead(l.spaceNote) || `O(${l.space})`;
const byId = i0 => { const id = OLD[i0] || i0; return id === MINE.id ? MINE : LESSONS.find(l => l.id === id); };
const base = () => C === MINE ? START : C.src, ekey = (g = 'java') => (C.id || L.id + '~' + C.name) + (g === 'java' ? '' : '@' + g);
let native = false, tip = '', job = 0;
/* which text does this tab show? Own code in this language runs in that language's engine. Otherwise the Java solution is translated. */
function pick() {
  const g = lang(), E = store.edits, o = E[ekey(g)]; native = false; tip = tip || ''; if (g !== 'java' && o != null) { native = true; src = o; return; }
  if (L === MINE && g !== 'java') { const q = g === 'js' ? 'ts' : g === 'ts' ? 'js' : ''; if (q && E[ekey(q)] != null) { native = true; src = E[ekey(q)]; if (g === 'js') src = { ts: src }; return; } }
  src = E[ekey()] ?? base(); const w = L === MINE && E[ekey()] == null && Object.keys(LANG).find(k => k !== g && E[ekey(k)] != null); if (w) tip = `Your own code is in ${LANG[w]}. This tab shows a sample, because the page cannot translate from ${LANG[w]} to ${LANG[g]}.`;
}
const MARK = { java: [/System\.out/, /\bboolean\b/, /\bString\b/, /\.length\(\)|\.charAt\(|\.equals\(/, /\b(HashMap|ArrayList|HashSet|ArrayDeque|Integer|Character)\b/, /\bpublic [\w<>\[\], ]+ [a-z]\w*\(/, /->/, /^import java/m, /\.length\b(?!\()/], cs: [/\bConsole\./, /^\s*using [A-Z]/m, /\bforeach\b/, /\b(Dictionary|IList|List<int>|IEnumerable)\b/, /\.(Length|Count|Add|ContainsKey|TryGetValue|Push|Pop|Enqueue)\b/, /\bpublic [\w<>\[\], ?]+ [A-Z]\w*\([^)]*\)\s*(\{|=>|$)/m, /\bbool\b/, /\bstring\b(?!\s*[;,)=|\[])/, /\bvar \w+ = new\b/], js: [/\bfunction\b/, /\bconsole\./, /===|!==/, /\b(let|const) [\w[{]/, /\([\w, ]*\) =>/, /@param \{/, /\bconstructor\(/, /\bprototype\b/] };
function detect(s) { const q = {}; for (const k in MARK) q[k] = MARK[k].filter(r => r.test(s)).length; const g = lang(), ts = /[\w)\]?]\s*:\s*(number|string|boolean|void|any|unknown|ListNode|TreeNode|Map<|Set<|Array<|\[)|^\s*(interface|type|enum) \w+/m.test(s.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '').replace(/\{[^{}]*\}(?=\s*[;,)])/g, '')); if (ts && q.js) q.js++; const b = Object.keys(q).sort((x, y) => q[y] - q[x])[0], now = g === 'ts' ? 'js' : g; if (!q[b] || q[now] >= q[b]) return g === 'js' && ts && q.js ? 'ts' : g; return b === 'js' ? (ts ? 'ts' : 'js') : b; }

/* ---- practice days and the checklist ---- */
store.days = store.days || {}; store.todo = store.todo || {}; store.times = store.times || {}; let walk = 0, from = 0, keysN = 0;
const BIT = { traced: 1, coded: 2, solved: 4 }, today = () => new Date().toLocaleDateString('en-CA');
/* sends practice to your account, if you are signed in. The server decides the date */
const signed = () => { try { return localStorage.getItem('dsa-signed'); } catch (e) { return null; } }, later = d => { store.queue = [...(store.queue || []), d].slice(-300); save(); };
const send = d => { if (signed()) return fetch('api/event', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }) }).then(r => { if (r.status === 401) localStorage.removeItem('dsa-signed'); else if (r.status >= 500) later(d); }).catch(() => later(d)); };
/* a finished Backend or System design topic counts as practice too */
const topicDone = id => { const d = store.days[today()] = store.days[today()] || {}; d[id] = 5; save(); send({ kind: 'solved', lesson: id }); };
/* ---- keeps your code, checklists and settings in your account. SAVED remembers a fingerprint of what the server has, so only changes are sent, and changes made offline are sent later ---- */
const SETS = ['last', 'lang', 'detail', 'mode', 'bigo', 'hashing', 'draft', 'goal', 'mute'], print = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = a * 33 ^ c; b = b * 31 + c | 0; } return s.length + '.' + (a >>> 0).toString(36) + (b >>> 0).toString(36); };
let SAVED = { u: '', m: {} }; const flat = () => { const o = {}; for (const k in store.edits) if (store.edits[k].length <= 20000) o['code:' + k] = store.edits[k]; for (const k in store.todo) if (store.todo[k]) o['todo:' + k] = String(store.todo[k]); for (const k in store.times) o['time:' + k] = JSON.stringify(store.times[k]); for (const k of SETS) if (store[k] != null) { const s = JSON.stringify(store[k]); if (s.length <= 20000) o['set:' + k] = s; } return o; };
const keepSaved = () => { try { localStorage.setItem('dsa-saved', JSON.stringify(SAVED)); } catch (e) { } }, status = t => { const e = $('acct').querySelector('small'); if (e && e.textContent !== t) e.textContent = t; };
function changed() { const now = flat(), d = []; for (const k in now) if (SAVED.m[k] !== print(now[k])) d.push([k, now[k]]); for (const k in SAVED.m) if (!(k in now)) d.push([k, null]); return d; }
let pushing = null, again = 0;
async function push(last) {
  if (pushing && !last) return pushing.then(() => push()); clearTimeout(syncT); const D = changed(); if (!D.length) return status('Saved'), true; status('Saving…');
  const run = async () => { while (D.length) { const part = []; let n = 0; while (D.length && part.length < 200 && (n += (D[0][1] || '').length + 200) < (last ? 55000 : 400000) || !part.length) part.push(D.shift()); const r = await fetch('api/save', { method: 'POST', keepalive: n < 60000, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: Object.fromEntries(part) }) }); if (r.status === 401) { syncOn = false; localStorage.removeItem('dsa-signed'); status('Sign in again to save'); return false; } if (!r.ok) throw Error(r.status); for (const [k, v] of part) if (v === null) delete SAVED.m[k]; else SAVED.m[k] = print(v); delete SAVED.p; keepSaved(); } again = 0; status('Saved'); return true; };
  pushing = run().catch(() => { status('Not saved yet, trying again'); again = Math.min(6, again + 1); syncT = setTimeout(push, 5000 * 2 ** again); return false; }).finally(() => { pushing = null; }); return pushing;
}
function syncSoon() { clearTimeout(syncT); syncT = setTimeout(push, 2500); }
/* puts one saved item into the page's data */
function putItem(k, v) { const i = k.indexOf(':'), a = k.slice(0, i), n = k.slice(i + 1); try { if (a === 'code') { if (v == null) delete store.edits[n]; else store.edits[n] = v; } else if (a === 'todo') { if (v == null) delete store.todo[n]; else store.todo[n] = +v || 0; } else if (a === 'time') { if (v == null) delete store.times[n]; else store.times[n] = JSON.parse(v); } else if (SETS.includes(n)) { if (v == null) delete store[n]; else store[n] = JSON.parse(v); } } catch (e) { } }
/* first time on this browser: both sides are joined, and the account wins for the same item. Later: send what is new here, then take what is new there */
async function sync(name) {
  try { SAVED = JSON.parse(localStorage.getItem('dsa-saved')) || SAVED; } catch (e) { } if (SAVED.u && SAVED.u !== name) { const now = flat(); for (const k in SAVED.m) if (now[k] != null && print(now[k]) === SAVED.m[k]) putItem(k, null); SAVED = { u: '', m: {} }; }
  const first = !SAVED.u, r = await fetch('api/save'); if (!r.ok) throw Error(r.status); const { items } = await r.json(), here = flat(), fp = v => v == null ? 'none' : print(v), P = SAVED.p || {}; let hit = 0;
  /* compares three things for each item: here, in the account, and what both had the last time */
  for (const k of new Set([...Object.keys(items), ...Object.keys(here), ...Object.keys(SAVED.m)])) {
    const mine = fp(here[k]), there = fp(items[k]), base = SAVED.m[k] || 'none'; let v = items[k], take = mine !== there && (mine === base || there !== base && (first || P[k] === mine)); if (first && k.startsWith('todo:') && here[k] && v) { v = String(+v | +here[k]); take = v !== here[k]; }
    if (take) { putItem(k, v); hit++; } if (there === 'none') delete SAVED.m[k]; else SAVED.m[k] = there;
  }
  delete SAVED.p;
  SAVED.u = name; keepSaved(); syncOn = true; save(); push(); if (!hit) return; CLOCK.redraw(); if (where() === 'home') home(); else if (!page && !editing) { langs(); view(store.detail); open(L, 0, wi); } else nav();
}
addEventListener('pagehide', () => { const D = syncOn ? changed() : []; if (!D.length) return; SAVED.p = Object.fromEntries(D.map(([k, v]) => [k, v === null ? 'none' : print(v)])); keepSaved(); push(1); }); addEventListener('online', () => { if (syncOn) push(); else if (signed()) account(); });
/* your account: sends what could not be sent before, then takes over what you did on other devices */
async function account() {
  let d; try { const Q = store.queue || []; store.queue = []; for (const x of Q) await send(x); if (Q.length) save(); const r = await fetch('api/me'); if (!r.ok) return; d = await r.json(); } catch (e) { return; } if (!d.ready && !d.user) return; const a = $('acct'); a.hidden = false; setIcon(a, d.user ? 'user' : 'lock', d.user ? `${esc(d.user.name)}<small></small>` : 'Sign in to save'); a.href = 'progress.html#account'; a.setAttribute('aria-label', d.user ? `Your account, ${d.user.name}` : 'Sign in or create an account');
  try { if (d.user) localStorage.setItem('dsa-signed', '1'); else localStorage.removeItem('dsa-signed'); } catch (e) { } if (d.user) sync(d.user.handle || d.user.name).catch(() => { syncOn = true; status('Not saved yet, trying again'); syncSoon(); }); if (!d.user || store.queue.length) return; const was = JSON.stringify([store.done, store.seen]); store.done = d.solved.filter(x => LESSONS.some(l => l.id === x)); for (const k in store.seen) delete store.seen[k]; for (const x of d.solved) if (x.includes('/')) store.seen[x] = 1; if (JSON.stringify([store.done, store.seen]) === was) return; save();
  if (where() === 'home') home(); else { nav(); if (!PARTS[page]) { mark(); todo(); } }
}
function did(kind) { const id = L === MINE ? 'my-code' : L.id, d = store.days[today()] = store.days[today()] || {}, was = d[id] || 0; if (was & BIT[kind]) return; d[id] = was | BIT[kind]; save(); if (id !== 'my-code' || kind === 'coded') send({ kind, lesson: id }); }
const bestI = () => L.best > 0 ? L.best : L.ways.length > 1 ? 1 : 0;
/* watching counts after 25 steps forward, or when you reach the end */
function watched() { if (!walk++) from = S - 1; const n = R.steps.length; if (L === MINE || !(walk >= 25 || (S === n - 1 && walk >= Math.min(8, n - 1 - from)))) return; const t = store.todo[L.id] || 0, b = wi === 0 ? 1 : wi === bestI() ? 2 : 0; if (b && !(t & b)) { store.todo[L.id] = t | b; save(); todo(); } did('traced'); }
function todo() {
  $('todo').hidden = L === MINE; if (L === MINE) return; const t = store.todo[L.id] || 0, l = [['Watch the first solution', t & 1, 'a'], [L.best > 0 ? 'Watch the best solution' : 'Watch the other solution', t & 2, 'b'], ['Write it yourself', t & 4, 'c'], ...(L.lc ? [['Solve it on LeetCode', t & 8, 'd']] : []), ['Mark as solved', okId(L), 'e']], at = l.findIndex(x => !x[1]);
  $('todo').innerHTML = l.map((x, i) => `<li class="${x[1] ? 'ok' : i === at ? 'at' : ''}"><button data-do="${x[2]}"${i === at ? ' aria-current="step"' : ''}><i aria-hidden="true">${x[1] ? '✓' : i + 1}</i>${x[0]}${x[1] ? '<span class="sr">, done</span>' : ''}</button></li>`).join('') + (at < 0 && next() ? `<li class="at"><button data-l="${next().id}"><i aria-hidden="true">›</i>Next: ${esc(next().title)}</button></li>` : '');
}
/* your solution with the body taken out, so you write it yourself */
function skeleton(t) {
  const X = t.split('\n'), ind = x => /^ */.exec(x)[0].length, blocks = []; for (let i = 0; i < X.length; i++) { if (!/\{\s*$/.test(X[i]) || !/\(.*\)|=>/.test(X[i]) || /^\s*(if|for|while|else|switch|do|try|\}|return)\b/.test(X[i])) continue; const d = ind(X[i]), e = X.findIndex((y, j) => j > i && ind(y) === d && /^\s*\}/.test(y)); if (e < 0) continue; const m = /([\w$]+)\s*(?:<[^>]*>)?\s*\([^()]*(?:\([^()]*\)[^()]*)*\)[^()]*\{\s*$/.exec(X[i]); blocks.push([i, e, m ? m[1] : '']); i = e; }
  const isMain = b => /^main$/i.test(b[2]), M = blocks.filter(isMain), own = blocks.filter(b => !isMain(b) && b[2] !== 'constructor'), inside = i => own.some(b => i >= b[0] && i <= b[1]), rest = X.filter((x, i) => !inside(i)).join('\n'), calls = b => new RegExp('\\b' + b[2] + '\\s*\\(').test(rest); if (!own.length || !own.some(calls)) return null;
  let first = true; const out = []; X.forEach((x, i) => { const b = own.find(q => i >= q[0] && i <= q[1]); if (!b) return out.push(x); if (!calls(b)) { if (i === b[1] && X[i + 1] === '') X[i + 1] = null; return; } if (i === b[0]) { out.push(x, ' '.repeat(ind(x) + 4) + (first ? '// write your solution here' : '// write this too')); first = false; } else if (i === b[1]) out.push(x); }); return out.filter(x => x != null).join('\n').replace(/\n{3,}/g, '\n\n');
}
function writeIt() { if (wi !== bestI()) open(L, 0, bestI()); const w = () => { if (!rows.length) return; const k = skeleton(rows.map(r => r.t).join('\n')); if (!editing) showEdit(true); if (k) { $('ed').value = k + '\n'; keysN = 0; stop(); R = { steps: [], out: [] }; start0 = null; blank(); $('now').innerHTML = '<p><b>Your turn.</b> Write the solution. Each line runs as soon as it is complete, and you see what it does in memory.</p>'; $('perf').hidden = true; typing(); } const T = $('ed'), p = T.value.indexOf('// write your'); T.focus({ preventScroll: true }); if (p >= 0) T.setSelectionRange(p, p + 27); setTimeout(() => { $('edw').scrollLeft = 0; $('edw').scrollTop = 0; }, 0); }; if (store.edits[ekey(lang())] != null) { delete store.edits[ekey(lang())]; save(); compile().then(w); } else setTimeout(w, 0); $('bench').scrollIntoView({ block: 'nearest' }); }
/* ---- start page ---- */
const ABOUT = ['How arrays, hash maps, sorting and recursion behave in memory. Start here, even if you know some of it.', 'The most common interview questions. The main trick: a hash map remembers what you have seen.', 'Walk through an array or a text with two positions, so you do not need a second loop.', 'A stack gives back the last thing you put in. Binary search throws away half of the data each time.', 'Objects that point to each other. This is where the picture helps most.', 'Linked lists with two branches. You learn recursion properly here.', 'Get the smallest item fast, and try every choice without getting lost.', 'Trees that can have loops: maps, networks and dependencies.', 'Save answers that you would otherwise calculate again.', 'Sort first, then make the best simple choice at each step.', 'Harder problems, for when the rest feels easy.'];
const next = () => ROAD.flatMap(r => r.ids).map(byId).find(l => !okId(l) && l !== L);
/* the complexity page. want = { kind: 'time' or 'space', k: 'n²' } opens it at that topic */
const IDEAS = [['bigo', 'Time and space complexity', 'What O(n) and O(n²) mean, with pictures. You need this to compare solutions.'], ['hashing', 'Arrays, Map and Set', 'How a lookup takes one step, the JavaScript tools, and the four patterns behind most first questions.']], HASHES = { bigo: '#big-o', hashing: '#arrays-map-set', backend: '#backend', system: '#system-design' };
let page = ''; const leave = () => { BIGO.stop(); HASHING.stop(); SYSTEM.stop(); page = ''; document.body.classList.remove('home', 'big0'); };
/* the parts of the site. The list in the side panel always shows the part that you are in */
store.seen = store.seen || {}; const PARTS = { backend: 1, system: 1 }, where = () => PARTS[page] ? page : page || !document.body.classList.contains('home') ? 'dsa' : 'home', seenN = p => SYSTEM.PAGES[p].T.filter(t => store.seen[p + '/' + t.id]).length;
const goDsa = () => { const F = ROAD.flatMap(r => r.ids).map(byId), was = byId(store.last); open(was && was !== MINE ? was : F.find(l => !okId(l)) || F[0], 1); scrollTo(0, 0); };
function concept(k, push, want) {
  stop(); leave(); const undone = IDEAS.find(x => x[0] !== k && !store[x[0]]), nx = ROAD.flatMap(r => r.ids).map(byId).find(l => !okId(l)) || byId(ROAD[0].ids[0]), ctx = { hl, esc, byId, next: nx, done: () => { if (!store[k]) { store[k] = 1; save(); nav(); } } };
  page = k; document.body.classList.add('home', 'big0'); if (PARTS[k]) { if (want) SYSTEM.go(k, want); SYSTEM.render($('home'), { ...ctx, seen: store.seen, save, nav, topic: topicDone }, k); } else if (k === 'bigo') BIGO.render($('home'), ctx, want); else HASHING.render($('home'), ctx); if (undone && !PARTS[k]) $('home').querySelector('.nextup').outerHTML = `<div class="nextup"><div><span>After this page</span><b>${undone[1]}</b></div><button class="go" data-idea="${undone[0]}" data-from="${k}">Continue</button></div>`;
  $('mine').setAttribute('aria-pressed', false); nav(); if (push) { try { history.replaceState(null, '', HASHES[k]); } catch (e) { location.hash = HASHES[k]; } } scrollTo(0, 0);
}
function home(push) {
  leave(); $('home').onclick = $('home').oninput = $('home').onsubmit = null; stop(); const F = ROAD.flatMap(r => r.ids).map(byId), un = F.find(l => !okId(l)), was = byId(store.last), go1 = was && was !== MINE && !okId(was) && Object.keys(store.todo).length ? was : un, at = go1 ? ROAD.findIndex(r => r.ids.includes(go1.id)) : -1, todoI = IDEAS.find(x => !store[x[0]]), fresh = !store.bigo && !store.done.length && !Object.keys(store.todo).length;
  $('home').innerHTML = `<h2>${fresh ? 'Get ready for interviews by watching how things work' : 'Welcome back'}</h2><p class="lead">${fresh ? 'See code run line by line, follow a request through a server, and build systems that don’t break. You don’t have to choose anything: press the button and go in order.' : go1 ? `You have solved ${store.done.length} of ${LESSONS.length} problems. Do this one next.` : 'You have solved every problem on the path. Open any of them again to keep them fresh.'}</p>
  <div class="hgrid"><div>${todoI && !store.done.length ? `<div class="nextup"><div><span>${todoI === IDEAS[0] ? 'First step' : 'Next step'}</span><b>${todoI[1]}</b></div><button data-idea="${todoI[0]}" class="go">${todoI === IDEAS[0] ? 'Start learning' : 'Continue'}</button></div>` : go1 ? `<div class="nextup"><div><span>${go1 === was && !fresh ? 'Continue' : fresh ? 'First problem' : 'Next problem'}, ${esc(ROAD[at].name.replace(/^\d+ (?!-)/, ''))}</span><b>${esc(go1.title)}</b></div><button data-l="${go1.id}" class="go">${fresh ? 'Start learning' : 'Continue'}</button></div>` : ''}
  <h3>Three labs</h3><div class="labs">${[['dsa', 'code', 'DSA', 'Algorithms, line by line, from arrays to dynamic programming. Start here.', store.done.length, LESSONS.length, 'solved'], ['backend', 'server', 'Backend', 'What a server does: requests, login, databases, and the bugs that appear with many users.', seenN('backend'), SYSTEM.PAGES.backend.T.length, 'done'], ['system', 'system', 'System design', 'Add caches, copies and queues to a site and see what breaks first. Then full designs.', seenN('system'), SYSTEM.PAGES.system.T.length, 'done']].map(([k, i, t, d, a, b, w]) => `<button data-sec="${k}">${icon(i, 30)}<b>${t}</b><span>${d}</span><small>${a} of ${b} ${w}</small><i class="mb" aria-hidden="true"><u style="width:${a / b * 100}%"></u></i></button>`).join('')}</div>
</div><aside class="hside"><h3>How to study one DSA problem</h3><ol class="how"><li><b>Watch the first solution.</b> Press Next and read what each line does. It is slow, but easy to understand.</li><li><b>Watch the best solution.</b> Look at the step count and find out why it is faster.</li><li><b>Write it yourself</b> in the editor here. It runs while you type.</li><li><b>Solve it on LeetCode</b> without looking, then mark it as solved.</li></ol></aside></div>
  <h3>The DSA path</h3><ol class="path">${IDEAS.map(([k, t, d], i) => `<li class="${store[k] ? 'ok' : todoI?.[0] === k && !store.done.length ? 'at' : ''}"><button data-idea="${k}"><i aria-hidden="true">${store[k] ? '✓' : i + 1}</i><span><b>${t}</b><em>${d}</em></span><small></small></button></li>`).join('')}${ROAD.map((r, i) => { const n = r.ids.map(byId).filter(okId).length, f = r.ids.map(byId).find(l => !okId(l)) || byId(r.ids[0]); return `<li class="${n === r.ids.length ? 'ok' : i === at && (!todoI || store.done.length) ? 'at' : ''}"><button data-l="${f.id}"><i aria-hidden="true">${n === r.ids.length ? '✓' : i + 1 + IDEAS.length}</i><span><b>${esc(r.name.replace(/^\d+ (?!-)/, ''))}</b><em>${ABOUT[i]}</em></span><small>${n} of ${r.ids.length}</small></button></li>`; }).join('')}</ol>`;
  document.body.classList.add('home'); nav(); $('mine').setAttribute('aria-pressed', false); if (push) { try { history.replaceState(null, '', '#start'); } catch (e) { location.hash = 'start'; } } scrollTo(0, 0);
}
/* ---- lessons ---- */
const okId = l => store.done.includes(l.id), row = l => `<button class="pr${okId(l) ? ' ok' : ''}" data-l="${l.id}" aria-current="${l === L && !page}"><i aria-hidden="true">✓</i>${esc(l.title)}${okId(l) ? '<span hidden>, solved</span>' : ''}</button>`;
const ideaRow = ([k, t]) => `<button class="pr idea${store[k] ? ' ok' : ''}" data-idea="${k}" aria-current="${page === k}"><i aria-hidden="true">✓</i>${t}</button>`;
function nav(tab) {
  const at0 = where(); document.body.dataset.at = at0; document.querySelectorAll('#parts [data-sec]').forEach(b => b.dataset.sec === at0 ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); $('tools').hidden = at0 !== 'dsa';
  if (at0 === 'home') { $('list').innerHTML = ''; $('prog').textContent = `${store.done.length} of ${LESSONS.length} problems solved`; $('pbar').style.width = store.done.length / LESSONS.length * 100 + '%'; return; }
  if (PARTS[at0]) { const T = SYSTEM.PAGES[at0].T, n = seenN(at0), N = $('list'), y = N.scrollTop, had = document.activeElement?.closest?.('#list') && document.activeElement.dataset.st; N.innerHTML = [...new Set(T.map(t => t.g))].map(g => `<h2 class="lh">${g}</h2>${T.filter(t => t.g === g).map(t => { const ok = store.seen[at0 + '/' + t.id]; return `<button class="pr${ok ? ' ok' : ''}" data-st="${t.id}" aria-current="${SYSTEM.id(at0) === t.id}"><i aria-hidden="true">✓</i>${esc(t.tab)}${ok ? '<span hidden>, done</span>' : ''}</button>`; }).join('')}`).join(''); N.scrollTop = y; if (had) N.querySelector(`[data-st="${had}"]`)?.focus({ preventScroll: true }); $('prog').textContent = `${n} of ${T.length} topics done`; $('pbar').style.width = n / T.length * 100 + '%'; return; }
  const road = store.mode !== 'growth', q = $('find').value.trim().toLowerCase(), N = $('list'), at = document.activeElement?.closest?.('#list') && document.activeElement.dataset, y = N.scrollTop;
  const G = road ? ROAD.map((r, i) => ({ k: i, n: r.name.replace(/^\d+ (?!-)/, ''), a: 'g', p: r.ids.map(byId) })) : CL.map(x => ({ k: x, n: `O(${x})`, a: 'c', p: LESSONS.filter(l => l.time === x) })), on = tab ?? (road ? ROAD.findIndex(r => r.ids.includes(L.id)) : L.time);
  if (q) { const f = LESSONS.filter(l => l.title.toLowerCase().includes(q)); N.innerHTML = IDEAS.filter(x => (x[1] + ' big o hash map set object sort').toLowerCase().includes(q)).map(ideaRow).join('') + f.map(row).join('') || '<p class="soft" style="padding:8px">No problem with that name. Paste your own code to trace it.</p>'; }
  else N.innerHTML = IDEAS.map(ideaRow).join('') + G.map(g => `<button class="grp" data-${g.a}="${g.k}" aria-expanded="${g.k === on}">${esc(g.n)}<span>${g.p.filter(okId).length}/${g.p.length}</span></button>${g.k === on ? g.p.map(row).join('') : ''}`).join('');
  document.querySelectorAll('#mode button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.m === 'road') === road));
  $('prog').textContent = `${store.done.length} of ${LESSONS.length} solved`; $('pbar').style.width = store.done.length / LESSONS.length * 100 + '%'; N.scrollTop = y;
  if (at) for (const k of ['l', 'g', 'c']) if (at[k] != null) N.querySelector(`[data-${k}="${at[k]}"]`)?.focus({ preventScroll: true });
  const c = N.querySelector('[aria-current=true]'); if (c && tab == null && (c.offsetTop - N.offsetTop < N.scrollTop || c.offsetTop - N.offsetTop > N.scrollTop + N.clientHeight - 50)) N.scrollTop = c.offsetTop - N.offsetTop - N.clientHeight / 3;
}
const drawer = on => { document.body.classList.toggle('open', on); $('menu').setAttribute('aria-expanded', on); if (on) $('shut').focus(); else if ($('side').contains(document.activeElement)) $('menu').focus(); };
/* on a wide screen the list can be hidden, and the page remembers it. On a narrow screen it opens over the page */
/* simple view is the start. Memory details adds addresses, sizes, the stack and the heap */
function view(detail, save1) { store.detail = detail; if (save1) save(); document.body.classList.toggle('plain', !detail); document.querySelectorAll('#view button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'detail') === !!detail)); $('h1s').innerHTML = detail ? 'Stack <span>one frame per call</span>' : 'Variables'; $('h1h').innerHTML = detail ? 'Heap <span>objects, found by address</span>' : 'Lists and objects'; $('kw').textContent = detail ? 'written now' : 'changed now'; $('stack')._p = $('heap')._p = null; if (typeof R !== 'undefined' && R.steps && R.steps.length) { const q = asking; if (!q) go(S, true); if (editing) perf(); } }
const wide = matchMedia('(min-width:1181px)'), side = (on, focus) => { store.noside = !on; save(); document.body.classList.toggle('noside', !on); if (focus) (on ? $('shut') : document.body.classList.contains('home') ? $('menu2') : $('menu')).focus({ preventScroll: true }); if (on) nav(); };
document.body.classList.toggle('noside', !!store.noside);
function open(l, push, k = 0) {
  const same = l === L && started && !document.body.classList.contains('home'); stop(); leave(); L = l; wi = Math.min(k, l.ways.length - 1); C = l.ways[wi]; started = true; tip = ''; store.last = l.id; save(); score = [0, 0]; verdict = '';
  if (push) { try { history.replaceState(null, '', '#' + l.id); } catch (e) { location.hash = l.id; } }
  if (!same || document.body.dataset.at !== where()) nav();
  $('title').textContent = l.title; CLOCK.moved(); $('mine').setAttribute('aria-pressed', l === MINE);
  todo(); idea(); { const part = (kind, k, t) => (kind === 'time' ? BIGO.TIME : BIGO.SPACE).some(y => y.k === k) ? `<button data-bo="${kind}" data-k="${k}" title="See what this means">${t}</button>` : `<span>${t}</span>`; $('big').innerHTML = C.time ? part('time', C.time, `Time ${bigT(C)}${C.per ? ' ' + C.per : ''}`) + part('space', C.space, `Space ${bigS(C)}`) : ''; }
  $('solved').hidden = l === MINE; mark(); $('lc').hidden = !l.lc; if (l.lc) $('lc').href = `https://leetcode.com/problems/${l.lc}/`; showEdit(false); ladder(same); compile().then(() => { $('reset').hidden = store.edits[ekey(lang())] == null; }); why();
}
let started = false;
function ladder(same) {
  $('steps').hidden = L === MINE; $('ask').innerHTML = L === MINE ? '' : `<b>Question:</b> ${esc(ASK[L.id] || '')}`; room(); if (L === MINE) { $('note').textContent = 'Paste an answer from LeetCode in Java, JavaScript, TypeScript or C#. It runs while you type, and the memory view follows your cursor.'; return; }
  if (!same) $('steps').innerHTML = L.ways.map((w, i) => `<button data-w="${i}"><b>${i + 1}. ${esc(w.name)}</b><span>${bigT(w)}${i === L.best ? ', best' : ''}</span></button>`).join('');
  [...$('steps').children].forEach((b, i) => b.setAttribute('aria-pressed', i === wi)); const on = $('steps').children[wi]; $('steps').scrollLeft = on.offsetLeft - $('steps').offsetLeft - 60;
  $('note').textContent = C.note || L.idea;
}
function mark() { const d = okId(L); setIcon($('solved'), 'check', d ? 'Solved' : 'Mark as solved'); $('solved').setAttribute('aria-pressed', d); }
async function compile(at) {
  walk = 0;
  inEd = false; off = 0; clearTimeout(liveT); clearTimeout(errT);
  const my = ++job; let g = lang(), warn = ''; pick(); const own = native; stop();
  if (src.ts == null) rows = src.replace(/\s+$/, '').split('\n').map((t, i) => ({ t, l: [i + 1] }));
  try {
    if (own && g !== 'cs') { await DSA.js.need(); if (my !== job) return false; if (src.ts != null) { src = VENDOR.strip(src.ts); rows = src.replace(/\s+$/, '').split('\n').map((t, i) => ({ t, l: [i + 1] })); } cls = null; const r = await DSA.js.run(src, g === 'ts'); if (my !== job) return false; R = r; idx = r.idx; }
    else if (own) { cls = DSA.cs.parse(src); idx = DSA.indexVars(cls); R = DSA.run(cls, { ...OPT.cs, trace: true, maxSteps: 9000, maxMs: 4000 }); }
    else { cls = DSA.parse(src); idx = DSA.indexVars(cls); if (g !== 'java') try { rows = DSA.translate(cls, g); const b = g === 'ts' && src === C.src && BANGS[L.id + '_' + wi]; if (b) rows = rows.map((x, i) => { let t = x.t; b.filter(q => q[0] === i).map(q => q[1]).sort((p, q) => q - p).forEach(p => { t = t.slice(0, p) + '!' + t.slice(p); }); return { ...x, t }; }); } catch (e) { warn = `This code cannot be shown in ${LANG[g]} yet, so it is shown in Java. ${e.message}.`; g = 'java'; cls = DSA.parse(src); }
      R = DSA.run(cls, { ...OPT[g], trace: true, maxSteps: 9000, maxMs: 4000 }); }
  } catch (e) { if (my !== job) return false; if (!(e instanceof DSA.Unsupported)) console.error(e); paint(); R = { steps: [], out: [] }; blank(); fail(e.message, e.line); lab(); return false; }
  $('memo').textContent = MEMO[g]; $('code').setAttribute('aria-label', LANG[g] + ' code'); $('tip').hidden = !tip; $('tip').textContent = tip; tip = '';
  $('err').hidden = !warn; $('err').textContent = warn;
  if (R.error && R.error.type === 'unsupported') { fail(R.error.msg, R.error.line); }
  else if (R.error && R.error.type === 'limit') { $('err').hidden = false; $('err').textContent = R.error.msg === 'steps' ? `Stopped after ${R.steps.length.toLocaleString('en-IN')} steps. Use a smaller input to see the end, or check for a loop that never finishes.` : R.error.msg === 'time' ? 'Stopped: the code ran for too long. Check for a loop that never finishes.' : 'Stopped: this input needs too much work or memory. Use a smaller one, or check for a loop that never finishes.'; }
  if (!R.steps.length) { paint(); blank(); lab(); return false; }
  paint(); S = 0; $('seek').max = R.steps.length - 1; asking = false; const f = R.steps.findIndex(s => s.kind === 'call' && s.frames.length > 1 && !s.frames[s.frames.length - 1].name.startsWith('new ')); go(at ?? Math.max(0, f)); lab(); return !(R.error && R.error.type === 'unsupported');
}
function blank() { S = 0; $('seek').max = 0; $('now').innerHTML = '<p>Nothing to show yet. Fix the message in the code panel.</p>'; for (const i of ['read', 'stack', 'heap', 'out', 'wires']) { $(i).innerHTML = ''; $(i)._p = null; } $('pos').textContent = '0 / 0'; for (const i of ['prev', 'first', 'next', 'last', 'over']) $(i).disabled = true; }
function fail(m, line) { $('err').hidden = false; $('err').textContent = (line ? `Line ${line}: ` : '') + m + '.'; if (!editing) showEdit(true); }
/* The live editor. While you type, the code runs after a short pause. off = lines that the page put above your code (ListNode, C# sample input) */
let inEd = false, off = 0, typed = 0, liveT = 0, errT = 0, start0 = null, inked = [], liveOk = '', perfO = '';
const box = () => inEd ? $('edbg') : $('code'), num = i => { const n = i + 1 - (inEd ? off : 0); return inEd && (n < 1 || n > typed) ? 'sample input' : 'line ' + n; }, cap = t => t[0].toUpperCase() + t.slice(1);
function ink() { /* repaints only the lines that changed, so the marks on the others stay */
  const E = $('edbg'), a = inked, b = $('ed').value.split('\n'); let p = 0, q = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++; while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
  for (let i = a.length - q - 1; i >= p; i--) E.children[i].remove(); const h = b.slice(p, b.length - q).map(t => `<div><i></i><u></u><span>${hl(t) || ' '}</span></div>`).join(''), at = E.children[p]; if (at) at.insertAdjacentHTML('beforebegin', h); else E.insertAdjacentHTML('beforeend', h);
  inked = b; typed = b.length; $('ed').style.width = `calc(${Math.max(10, ...b.map(t => t.replace(/\t/g, '    ').length)) + 4}ch)`; $('ed').style.height = $('edbg').offsetHeight + 'px';
}
const clearInk = () => { inked = []; $('edbg').innerHTML = ''; };
function showEdit(on) {
  clearTimeout(liveT); clearTimeout(errT); editing = on; if (!on) { inEd = false; off = 0; } $('edw').hidden = !on; $('perf').hidden = true; $('stage').classList.remove('old'); $('code').hidden = on; $('run').hidden = !on; setIcon($('run'), 'check', 'Done'); setIcon($('edit'), on ? 'close' : 'edit', on ? 'Cancel' : 'Edit'); $('copy').hidden = on; document.body.classList.toggle('editing', on);
  $('reset').hidden = store.edits[ekey(lang())] == null; if (on) { $('ed').value = rows.map(r => r.t).join('\n') + '\n'; $('ed').setAttribute('aria-label', LANG[lang()] + ' code editor'); clearInk(); ink(); inEd = true; off = 0; liveOk = ''; keysN = 0; start0 = R.steps.length && !R.error && (native || lang() === 'java') ? R.steps[R.steps.length - 1].ops : null; if (R.steps.length) { go(S); perf(); } }
}
/* ---- code panel ---- */
const KW = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(\d[\w.]*)\b|\b(static|public|private|final|class|int|long|double|boolean|char|void|new|return|if|else|for|while|do|break|continue|null|true|false|this|switch|case|default|throw|function|const|let|of|in|constructor|bool|string|number|foreach|using|out|var|extends|super|interface|type|enum|import|readonly|yield|async|await|typeof|instanceof|try|catch|finally)\b/g;
const hl = s => { let o = '', p = 0; s.replace(KW, (m, c, q, n, k, i) => { o += esc(s.slice(p, i)) + `<span class="${c ? 'cm' : q ? 'st' : n ? 'nu' : 'kw'}">${esc(m)}</span>`; p = i + m.length; }); return o + esc(s.slice(p)); };
function paint() { $('code').innerHTML = rows.map((r, i) => `<div><i>${i + 1}</i><u></u><span>${hl(r.t) || ' '}</span></div>`).join(''); }

/* ---- memory drawing ---- */
const plain = () => !store.detail;
const val = (v, o) => v && v.k === 'ref' && plain() ? `<span>${esc(PLAIN.lit(v, o, 1))}</span>` : !v || v.k === 'unset' ? '<span class="nul">empty</span>' : v.k === 'null' ? '<span class="nul">null</span>' : v.k === 'ref' ? `<span class="ref" style="--c:${col(v.id)}" data-r="${v.id}">${o[v.id] ? hex(o[v.id].addr) : 'view'}</span>` : v.k === 'str' ? esc(JSON.stringify(v.s)) : v.k === 'char' ? `'${esc(v.s)}'` : esc(v.s);
const POINT = /^(lo|hi|low|high|left|right|l|r|i|j|k|start|end|mid|slow|fast|read|write|pivot)$/;
function pointers(name, st, len, only) {
  const f = st.frames[st.frames.length - 1]; if (!f || !name) return {}; const known = idx[f.m]?.[name] || new Set(), out = {};
  for (const v of f.vars) if (v.v.k === 'int' && (known.has(v.n) || (only && known.size && POINT.test(v.n)))) { const n = +v.v.s; if (n >= 0 && n < len) (out[n] = out[n] || []).push(v.n); } return out;
}
function cells(o, all, tch, pt = {}, lbl = i => i) {
  const M = 48, n = o.cells.length; return `<div class="cells">${o.cells.slice(0, M).map((c, i) => `<div class="cell ${tch[o.id + ':' + i] || ''}"><s>${lbl(i)}</s><b>${val(c, all)}</b>${pt[i] ? `<em data-p="${esc(pt[i].join(' '))}">▲${esc(pt[i].join(' '))}</em>` : ''}</div>`).join('')}${n > M ? `<span class="nul">… ${n - M} more</span>` : ''}${n ? '' : '<span class="nul">no items</span>'}</div>`;
}
function nodeClass(t, o) { if (R.shape) { const h = R.shape[t], k = h && Object.keys(h.d); return !!h && (!o || t !== 'Object' || k.every(n => o.fields.some(f => f.n === n)) && (k.length > 0)); } const c = cls && cls[t]; if (!c) return false; const has = x => x.name === t || (x.args || []).some(has); return c.fields.some(f => !f.isStatic && has(f.type)); }
function drawNodes(t, ns, all, st, tch) {
  const ids = new Set(ns.map(n => n.id)), E = [];
  for (const n of ns) for (const f of n.fields) { const x = f.v.k === 'ref' && all[f.v.id]; if (!x) continue; if (ids.has(x.id)) E.push([n.id, x.id, f.n]); else if (x.cells) x.cells.forEach((c, i) => c.k === 'ref' && ids.has(c.id) && E.push([n.id, c.id, x.cells.length === 26 ? String.fromCharCode(97 + i) : i])); else if (x.ents) x.ents.forEach(e => e.v.k === 'ref' && ids.has(e.v.id) && E.push([n.id, e.v.id, e.k.s])); }
  const back = l => /^(prev|parent|random)$/.test(l), kids = {}, inn = new Set(); for (const [a, b, l] of E) if (!back(l)) { (kids[a] = kids[a] || []).push([b, l]); inn.add(b); }
  const tree = R.shape ? Object.keys(R.shape[t].d).filter(k => !back(k)).length > 1 || !!R.shape[t].c : cls[t].fields.filter(f => f.type.name === t && !back(f.name)).length > 1 || cls[t].fields.some(f => f.type.args.length || f.type.dims);
  const P = {}, W = 66; let x = 0, H = 1;
  if (tree) { const seen = new Set(), go = (id, d) => { if (seen.has(id)) return; seen.add(id); H = Math.max(H, d + 1); const k = kids[id] || [], lr = k.some(c => c[1] === 'left' || c[1] === 'right'); if (lr) { const l = k.find(c => c[1] === 'left'), r = k.find(c => c[1] === 'right'); if (l) go(l[0], d + 1); P[id] = [x++, d]; if (r) go(r[0], d + 1); } else { const s = x; k.forEach(c => go(c[0], d + 1)); if (x === s) x++; const kp = k.map(c => P[c[0]]).filter(q => q && q[1] === d + 1); P[id] = [kp.length ? (kp[0][0] + kp[kp.length - 1][0]) / 2 : s, d]; } }; ns.forEach(n => inn.has(n.id) || go(n.id, 0)); ns.forEach(n => P[n.id] || go(n.id, 0)); }
  else ns.forEach(n => P[n.id] = [x++, 0]);
  const X = id => 40 + P[id][0] * W, Y = id => 42 + P[id][1] * 78, vars = {}; const f = st.frames[st.frames.length - 1];
  if (f) { for (const v of [...f.vars, ...(f.self ? [{ n: 'this', v: f.self }] : [])]) if (v.v.k === 'ref' && ids.has(v.v.id)) (vars[v.v.id] = vars[v.v.id] || []).push(v.n); }
  const lines = E.map(([a, b, l]) => { const x1 = X(a), x2 = X(b), y1 = Y(a), y2 = Y(b), c = back(l) ? 'var(--edge)' : 'var(--ink)'; let d; if (y1 !== y2) d = `M${x1} ${y1 + 17}L${x2} ${y2 - 19}`; else if (a === b) d = `M${x1 + 8} ${y1 + 17}q14 24 -16 2`; else if (x2 - x1 === W && !back(l)) d = `M${x1 + 23} ${y1}L${x2 - 25} ${y2}`; else { const h = 24 + Math.min(20, Math.abs(x2 - x1) / 12); d = `M${x1} ${y1 + 17}C${x1} ${y1 + 17 + h} ${x2} ${y2 + 17 + h} ${x2} ${y2 + 20}`; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2" ${back(l) ? 'stroke-dasharray="4 4"' : ''} marker-end="url(#ah)"/>` + (y1 !== y2 && !/left|right/.test(l) ? `<text x="${(x1 + x2) / 2 + 12}" y="${(y1 + y2) / 2 + 4}" style="fill:#ffbe3d">${esc(l)}</text>` : ''); }).join('');
  const w = Math.max(1, x) * W + 10, h = 42 + (H - 1) * 78 + 72;
  return `<div class="draw"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t)} objects and their links"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>${lines}${ns.map(n => { const p = n.fields.filter(q => !['ref', 'null', 'boolean', 'unset'].includes(q.v.k)).slice(0, 2).map(q => q.v.s).join(':'); const flag = n.fields.find(q => q.v.k === 'boolean' && q.v.s === 'true'); return `<g opacity="${n.dead ? .4 : 1}"><rect x="${X(n.id) - 23}" y="${Y(n.id) - 17}" width="46" height="34" rx="6" fill="${tch['w' + n.id] ? 'var(--now)' : 'var(--stage)'}" stroke="${col(n.id)}" stroke-width="${flag ? 5 : 2}"/><text x="${X(n.id)}" y="${Y(n.id) + 5}"${tch['w' + n.id] ? ' style="fill:var(--onnow);stroke:var(--now)"' : ''}>${esc(p || (flag ? '✓' : '·'))}</text>${vars[n.id] ? `<text x="${X(n.id)}" y="${Y(n.id) - 23}" data-p="${esc(vars[n.id].join(' '))}" style="fill:var(--ink);font-size:13px">${esc(vars[n.id].join(','))}</text>` : ''}</g>`; }).join('')}</svg></div>`;
}
const isArr = o => o.kind === 'arr' || !!o.js;
function heapHtml(st) {
  const easy = plain(); if (easy) st = { ...st, heap: st.heap.filter(o => !o.dead), collected: 0 };
  const all = {}, tch = {}; st.heap.forEach(o => all[o.id] = o); for (const t of st.touch) { const k = t.id + ':' + t.i; if (tch[k] !== 'w') tch[k] = t.w ? 'w' : 'r'; if (t.w) tch['w' + t.id] = 1; }
  const f = st.frames[st.frames.length - 1], names = {}; if (f) for (const v of f.vars) if (v.v.k === 'ref') (names[v.v.id] = names[v.v.id] || []).push(v.n); if (easy && f && f.self && f.self.k === 'ref') (names[f.self.id] = names[f.self.id] || []).push('this'); const html = [];
  if (f) for (const v of f.vars) if (v.v.k === 'str' && idx[f.m]?.[v.n] && v.v.s.length) html.push(`<div class="ob" style="--c:var(--edge)"><header>${esc(v.n)} <span>${easy ? 'text' : `String, ${v.v.s.length} characters`}</span></header>${cells({ id: 0, cells: [...v.v.s].map(s => ({ k: 'x', s })) }, all, {}, pointers(v.n, st, v.v.s.length, true))}</div>`);
  const inner = new Set(), nodes = {};
  for (const o of st.heap) { if (o.cells && isArr(o)) { const k = o.cells.filter(c => c.k === 'ref'); if (k.length && k.every(c => all[c.id] && isArr(all[c.id]))) { o.rows = 1; k.forEach(c => inner.add(c.id)); } } if (o.kind === 'obj' && nodeClass(o.title, o)) (nodes[o.title] = nodes[o.title] || []).push(o); }
  for (const t in nodes) if (nodes[t].length <= 60) html.push(drawNodes(t, nodes[t], all, st, tch));
  const one = st.heap.filter(isArr).length === 1; let shown = 0;
  for (const o of st.heap) {
    if (inner.has(o.id) && !(names[o.id] && !st.heap.some(p => p.rows && !p.dead && p.cells.some(c => c.id === o.id)))) continue; if (easy && o.kind === 'obj' && (nodes[o.title] || !o.fields.length)) continue; if (++shown > (easy ? 12 : 40)) continue;
    const nm = names[o.id]; let b = '', info = `${o.size} bytes`;
    if (isArr(o)) { if (o.cap > o.cells.length) info += `, ${o.cells.length} of ${o.cap} slots used`; if (o.rows) b = o.cells.map((c, i) => c.k === 'ref' ? `<div class="row"><span class="ad" style="--c:${col(c.id)}">[${i}]</span>${cells(all[c.id], all, tch, nm ? pointers(nm[0] + '[]', st, all[c.id].cells.length) : {})}</div>` : `<div class="nul">[${i}] null</div>`).join(''); else b = cells(o, all, tch, nm ? nm.reduce((p, n) => Object.assign(p, pointers(n, st, o.cells.length, one)), {}) : {}); }
    else if (o.kind === 'obj') b = `<div class="fds">${o.fields.map(q => `<span class="fd ${tch[o.id + ':' + q.n] || ''}"><small>${esc(q.n)}</small> ${val(q.v, all)}</span>`).join('') || '<span class="nul">no fields</span>'}</div>`;
    else if (o.ents) { const G = new Map(); o.ents.forEach(e => { const k = easy || o.mt === 'tree' || e.lab == null ? e.ks : e.lab; if (!G.has(k)) G.set(k, []); G.get(k).push(e); }); info += o.mt === 'tree' ? `, ${o.ents.length} sorted` : o.cap ? `, ${o.ents.length} in ${o.cap} ${o.unit || 'buckets'}` : ', no table yet'; b = `<div class="fds">${[...G].slice(0, 40).map(([k, es]) => `<span class="fd ${es.map(e => tch[o.id + ':' + e.ks]).find(Boolean) || ''}">${easy || o.mt === 'tree' ? '' : `<small>${k}:</small> `}${es.map(e => o.isSet ? val(e.k, all) : `${val(e.k, all)} → ${val(e.v, all)}`).join(', then ')}</span>`).join('') || '<span class="nul">empty</span>'}</div>`; }
    else if (o.kind === 'sb') { info += `, length ${o.s.length}`; b = `<div class="fds"><span class="fd">${esc(JSON.stringify(o.s))}</span></div>`; }
    else { const n = o.cells.length; info += o.cap ? `, ${n} of ${o.cap} slots used` : ''; b = cells(o, all, tch, nm ? nm.reduce((p, q) => Object.assign(p, pointers(q, st, n)), {}) : {}, i => o.kind === 'stack' ? (i === n - 1 ? 'top' : i) : o.kind === 'deque' ? (i === 0 ? 'front' : i === n - 1 ? 'back' : '·') : i); if (o.kind === 'pq' && n > 1) { for (let i = 0, w = 1, q = R.model === 'net' ? 4 : 2; i < n && i < 31; i += w, w *= q) b += `<div class="lv">${o.cells.slice(i, i + w).map(c => `<span>${val(c, all)}</span>`).join('')}</div>`; } }
    html.push(`<div class="ob${o.dead ? ' dead' : ''}" id="o${o.id}" style="--c:${col(o.id)}"><header>${nm ? esc(nm.join(', ')) + ' ' : ''}${easy ? `<span>${nm ? '' : 'a '}${o.kind === 'obj' ? esc(o.title) : PLAIN.KIND(o)}</span></header>` : `<span>${esc(o.title)}</span><span class="ad">${hex(o.addr)}</span><span>${o.dead ? 'garbage, ' : ''}${info}</span></header>`}${b}</div>`);
  }
  { const m = easy ? 12 : 40; if (shown > m) html.push(`<p class="nul">… ${shown - m} more</p>`); } if (st.collected) html.push(`<p class="nul">${st.collected} older garbage objects already collected</p>`); return html.length ? html : easy ? ['<p class="nul">No lists or objects yet.</p>'] : ['<p class="nul">Empty. Nothing has been created with “new” yet.</p>'];
}
/* simple view: only the variables of the running function, and the calls that wait for it */
function varsHtml(st) {
  const A = PLAIN.all(st), F = st.frames, f = F[F.length - 1], w = new Set(st.wrote), d = F.length - 1, out = []; if (!f) return [];
  const vs = f.vars.filter(v => !(v.n === 'args' && /^main$/i.test(f.m)) && !(v.v.k === 'ref' && A[v.v.id] && A[v.v.id].kind !== 'obj')); /* lists, maps and sets are drawn on the right */
  out.push(`<div class="fr cur"><header>${esc(f.name)}</header>${vs.map(v => `<div class="v${w.has(d + ':' + v.n) ? ' new' : ''}"><span>${esc(v.n)}</span><span>${val(v.v, A)}</span></div>`).join('')}${f.ret ? `<div class="v new"><span>answer</span><span>${val(f.ret, A)}</span></div>` : ''}${vs.length || f.ret ? '' : '<div class="v"><span class="nul">none yet</span></div>'}</div>`);
  const W = F.slice(1, -1).reverse(); if (W.length) out.push(`<div class="waits"><h4>Waiting for it to finish</h4>${W.slice(0, 6).map(q => `<div>${esc(q.name)}(${esc(q.vars.filter(v => v.v.k !== 'ref' || A[v.v.id]?.kind === 'obj').slice(0, 2).map(v => `${v.n} = ${PLAIN.lit(v.v, A, 1)}`).join(', '))})</div>`).join('')}${W.length > 6 ? `<div>and ${W.length - 6} more</div>` : ''}</div>`);
  if (st.statics.length) { const s = st.statics.filter(v => v.v.k !== 'ref'); if (s.length) out.push(`<div class="fr"><header>shared</header>${s.map(v => `<div class="v"><span>${esc(v.n)}</span><span>${val(v.v, A)}</span></div>`).join('')}</div>`); } return out;
}
function stackHtml(st) {
  if (plain()) return varsHtml(st);
  const ln = n => { const i = rows.findIndex(r => r.l.includes(n)); return i < 0 ? '' : num(i); };
  const all = {}; st.heap.forEach(o => all[o.id] = o); const F = [...st.frames].reverse(), M = 7, w = new Set(st.wrote);
  return F.slice(0, M).map((f, i) => { const d = F.length - 1 - i; return `<div class="fr${i ? '' : ' cur'}"><header>${esc(f.name)}<span>${ln(f.line)}</span></header>${f.self ? `<div class="v"><span>this</span><span>${val(f.self, all)}</span></div>` : ''}${f.vars.filter(v => !(v.n === 'args' && /^main$/i.test(f.m))).map(v => `<div class="v${w.has(d + ':' + v.n) ? ' new' : ''}"><span>${esc(v.n)} <small>${esc(v.t.replace(/<.*>/, ''))}</small></span><span>${val(v.v, all)}</span></div>`).join('')}${f.ret ? `<div class="v new"><span>returns</span><span>${val(f.ret, all)}</span></div>` : ''}</div>`; }).concat(F.length > M ? `<p class="nul">… ${F.length - M} more frames below</p>` : [], st.statics.length ? `<div class="fr"><header>static fields<span>shared</span></header>${st.statics.map(v => `<div class="v"><span>${esc(v.n)}</span><span>${val(v.v, all)}</span></div>`).join('')}</div>` : []);
}
let wireH = '', wireT = 0; const wire = () => { wireT = wireT || requestAnimationFrame(() => { wireT = 0; wires(); }); };
/* the page can be drawn smaller than 100%, but positions are read in real pixels. This is the factor between the two */
const scale = e => e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1;
function wires() {
  if (plain()) { if (wireH) $('wires').innerHTML = wireH = ''; return; }
  const s = $('memin').getBoundingClientRect(), z = scale($('memin')); let h = '';
  if (s.width / z > 480 && innerWidth > 560) document.querySelectorAll('#stack .fr.cur .ref').forEach(r => { const t = $('o' + r.dataset.r); if (!t) return; const a = r.getBoundingClientRect(), b = t.getBoundingClientRect(), x1 = (a.right - s.left) / z + 3, y1 = (a.top + a.height / 2 - s.top) / z, x2 = (b.left - s.left) / z - 2, y2 = (b.top - s.top) / z + 17; h += `<path d="M${x1} ${y1}C${x1 + 22} ${y1} ${x2 - 22} ${y2} ${x2} ${y2}" fill="none" stroke="${col(+r.dataset.r)}" stroke-width="2"/><circle cx="${x2}" cy="${y2}" r="4" fill="${col(+r.dataset.r)}"/>`; });
  if (wireH !== h) $('wires').innerHTML = wireH = h;
}
/* ---- stepping ---- */
const NF = new Intl.NumberFormat('en-IN');
/* replaces only the cards whose HTML changed */
function patch(el, list) {
  const old = el._p, n = list.length; el._p = list; if (!old || el.children.length !== old.length || Math.abs(old.length - n) > 6) { el.innerHTML = list.join(''); return; }
  for (let i = old.length; i > n; i--) el.lastElementChild.remove();
  for (let i = 0; i < Math.min(n, old.length); i++) if (old[i] !== list[i]) el.children[i].outerHTML = list[i];
  if (n > old.length) el.insertAdjacentHTML('beforeend', list.slice(old.length).join(''));
}
/* the workbench takes the height that the lines above it leave free */
function room() { requestAnimationFrame(() => { const b = $('bench'), z = scale($('memin')) || 1, t = (b.getBoundingClientRect().top + scrollY) / z; if (t > 0) document.documentElement.style.setProperty('--used', Math.round(t + document.querySelector('.ctl').offsetHeight + 4) + 'px'); }); }
addEventListener('resize', room); document.fonts?.ready.then(room);
/* a dry run: each column is one round of changes in the running call, oldest on the left. The step number on top jumps there */
let memTop = 0;
function trace(n) {
  const box = $('trace'); if (!plain()) { box.innerHTML = ''; return; }
  /* after the call is finished, its table stays */ let e = n; if (R.steps[n].frames.length < 2) for (let i = n; i > 0 && n - i < 200; i--) if (R.steps[i].frames.length > 1) { e = i; while (e > 0 && R.steps[e].frames.length > 2) e--; break; }
  const at = n, st = R.steps[n = e], d = st.frames.length - 1, f = st.frames[d], C = [], names = new Set(); if (!f) { box.innerHTML = ''; return; }
  let a = n; while (a > 0 && n - a < 4000 && !(R.steps[a].kind === 'call' && R.steps[a].frames.length === d + 1) && R.steps[a - 1].frames.length > d) a--;
  for (let i = a; i <= n; i++) { const s = R.steps[i], g = s.frames[d]; if (s.frames.length !== d + 1 || s.kind === 'call') continue; const w = (s.wrote || []).filter(x => x.startsWith(d + ':')).map(x => x.slice(x.indexOf(':') + 1)).filter(x => { const v = g.vars.find(q => q.n === x); return v && v.v.k !== 'ref' && v.v.k !== 'unset' && v.v.s !== 'undefined'; }); if (!w.length) continue; let c = C[C.length - 1]; if (!c || w.some(x => c.ch.has(x))) C.push(c = { s: i, ch: new Set() }); w.forEach(x => { c.ch.add(x); names.add(x); }); c.s = i; c.v = Object.fromEntries(g.vars.map(q => [q.n, q.v])); }
  const again = st.frames.filter(q => q.name === f.name).length > 1 || !names.size; if (again && d > 0) { const K = calls(at); if (K.length > 1) return show(at, box, 'Calls so far', 'each call and what it gave back. Press a step number to go back there', ['Call', 'Answer'], K.slice(-60), (c, k) => k === 'Call' ? c.t : c.r ?? '…', (c, k) => k === 'Call' ? c.open : c.r != null, K.findLastIndex(c => c.now)); }
  const N = [...names].slice(0, 7), V = C.slice(-60), sh = v => { if (!v || v.k === 'unset') return ''; const t = PLAIN.lit(v, {}, 1); return v.k === 'ref' ? '…' : t.length > 14 ? t.slice(0, 12) + '…' : t; };
  show(at, box, 'Values so far', 'like a dry run on paper. Press a step number to go back there', N, V, (c, k) => sh(c.v[k]), (c, k) => c.ch.has(k), V.length - 1);
}
/* every call of your own functions until step n, with its arguments and its answer */
function calls(n) {
  const K = [], open = []; for (let i = Math.max(0, n - 6000); i <= n; i++) { const s = R.steps[i], d = s.frames.length - 1, f = s.frames[d]; if (d < 1 || f.name.startsWith('new ')) continue;
    if (s.kind === 'call') { const A = PLAIN.all(s), a = f.vars.filter(v => { const o = v.v.k === 'ref' && A[v.v.id]; return !o || o.kind === 'obj'; }).slice(0, 3).map(v => PLAIN.lit(v.v, A, 1)); K.push(open[d] = { s: i, t: `${f.name}(${a.join(', ')})`, d }); open.length = d + 1; }
    else if (s.kind === 'ret' && open[d]) { const A = PLAIN.all(s); open[d].r = f.ret ? PLAIN.lit(f.ret, A, 1) : 'done'; } }
  const d = R.steps[n].frames.length - 1; K.forEach(c => { c.open = open[c.d] === c && c.d <= d; c.now = open[d] === c; }); return K;
}
function show(n, box, title, hint, N, V, val, bold, now) {
  box.innerHTML = `<h3>${title}<span>${N.length ? hint : ''}</span></h3>` + (N.length ? `<div class="tt" tabindex="0"><table><thead><tr><th scope="col">Step</th>${V.map((c, i) => `<td class="${i === now ? 'z' : ''}"><button data-step="${c.s}" aria-label="Go to step ${c.s + 1}">${c.s + 1}</button></td>`).join('')}</tr></thead><tbody>${N.map(k => `<tr><th scope="row">${esc(k)}</th>${V.map((c, i) => `<td class="${bold(c, k) ? 'c' : ''}${i === now ? ' z' : ''}">${esc(val(c, k))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p>Press Next. When a number or a text changes, it is written down here, so you can read the whole run from left to right.</p>');
  const t = box.querySelector('.tt'); if (t) { const z = t.querySelector('thead .z'); t.scrollLeft = z ? z.offsetLeft - t.clientWidth + z.offsetWidth + 60 : t.scrollWidth; }
  /* the lists above keep the tallest height so far, so the table does not jump */
  const m = $('mem'); if (!n) memTop = 0; memTop = Math.max(memTop, $('memin').offsetHeight); m.style.minHeight = Math.min(memTop, $('stage').offsetHeight * .5) + 'px';
}
/* pointers slide from their old place to the new one, and a new call drops in. Only transform and opacity move, so it stays fast */
const calm = matchMedia('(prefers-reduced-motion:reduce)'), marks = () => { const m = {}; for (const e of $('heap').querySelectorAll('[data-p]')) { const b = e.getBoundingClientRect(), k = e.closest('.ob')?.id || 'draw'; for (const n of e.dataset.p.split(' ')) m[k + ' ' + n] = b; } return m; };
let deep = 0;
function slide(old, depth) {
  const ms = timer ? Math.min(240, $('speed').value * .55) : 240, ease = 'cubic-bezier(.2,.7,.2,1)', z = scale($('heap'));
  for (const e of $('heap').querySelectorAll('[data-p]')) { const k = e.closest('.ob')?.id || 'draw', a = e.dataset.p.split(' ').map(n => old[k + ' ' + n]).find(Boolean); if (!a) { e.animate([{ opacity: 0 }, { opacity: 1 }], ms); continue; } const b = e.getBoundingClientRect(), x = (a.left + a.width / 2 - b.left - b.width / 2) / z, y = (a.top - b.top) / z; if (Math.abs(x) > 1 || Math.abs(y) > 1) e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: ms, easing: ease }); }
  if (depth !== deep) { const f = $('stack').querySelector('.fr.cur'); if (f) f.animate([{ opacity: .2, transform: `translateY(${depth > deep ? -10 : 10}px)` }, { opacity: 1, transform: 'none' }], { duration: ms, easing: ease }); }
  $('now').animate([{ opacity: .35 }, { opacity: 1 }], ms * .8);
}
function go(n, quiet) { n = Math.max(0, Math.min(n, R.steps.length - 1));
  const st = R.steps[S = Math.max(0, Math.min(R.steps.length - 1, n))]; if (!st) return; asking = false;
  const top = Math.max(1, ...Object.values(st.hit)), wait = new Set(st.frames.slice(0, -1).map(f => f.line));
  let at = rows.findIndex(r => r.l.includes(st.line)); if (at < 0) rows.forEach((r, i) => { if (r.l.length && Math.min(...r.l) <= st.line) at = i; });
  const K = box().children; if (inEd) for (let i = Math.max(0, rows.length - off); i < K.length; i++) if (K[i]._s) { K[i].className = ''; K[i].children[1].textContent = ''; K[i]._s = null; }
  for (let i = 0; i < rows.length; i++) { const l = rows[i].l, d = K[i - (inEd ? off : 0)]; if (!d) continue; const o = d._s || { c: '', h: 0, p: 0 }; let h = 0, w = false; for (const x of l) { if (st.hit[x] > h) h = st.hit[x]; if (wait.has(x)) w = true; } const c = i === at ? 'on' : w ? 'wait' : '', p = h ? Math.round(h / top * 100) : 0; if (o.c === c && o.h === h && o.p === p) continue; const u = d.children[1]; if (o.c !== c) d.className = c; if (o.h !== h) u.textContent = h ? '×' + h : ''; if (o.p !== p) u.style.setProperty('--h', p + '%'); d._s = { c, h, p }; }
  const seen = new Set(), notes = st.notes.filter(x => !seen.has(x.t) && seen.add(x.t)).slice(-6);
  if (plain()) { const T = PLAIN.say(st); $('now').innerHTML = (verdict ? `<p><b>${verdict}</b></p>` : '') + `<p class="first"><b>${cap(num(at))}.</b> ${esc(T[0])}</p>` + T.slice(1).map(x => `<p>${esc(x)}</p>`).join(''); verdict = ''; }
  else $('now').innerHTML = (verdict ? `<p><b>${verdict}</b></p>` : '') + `<p><b>${cap(num(at))}.</b> ${notes.length ? esc(notes[0].t) : 'Done. Nothing in memory changed.'}</p>${notes[0]?.m ? `<div class="m">${esc(notes[0].m)}</div>` : ''}` + notes.slice(1).map(x => `<p>${esc(x.t)}</p>${x.m ? `<div class="m">${esc(x.m)}</div>` : ''}`).join(''); verdict = '';
  $('read').innerHTML = plain() ? '<div>What your code holds right now</div>' : [[st.ops, 'steps of work'], [st.frames.length, st.frames.length === 1 ? 'stack frame' : 'stack frames'], [st.bytes, 'heap bytes in use'], [st.gone + st.collected, 'garbage objects']].map(([a, b]) => `<div><b>${NF.format(a)}</b>${b}</div>`).join('');
  const moves = !quiet && !calm.matches, old = moves && marks(); patch($('stack'), stackHtml(st)); patch($('heap'), heapHtml(st));
  const o = R.out.slice(0, st.out).join(''); $('out').innerHTML = '<span>Printed output</span>\n' + (esc(o) || '<span>nothing yet</span>');
  $('seek').value = S; $('seek').style.setProperty('--p', S / Math.max(1, R.steps.length - 1) * 100 + '%'); $('seek').setAttribute('aria-valuetext', `Step ${S + 1} of ${R.steps.length}`); $('pos').textContent = `${S + 1} / ${R.steps.length}`; $('prev').disabled = $('first').disabled = !S; $('next').disabled = $('last').disabled = $('over').disabled = S === R.steps.length - 1;
  /* everything is written. Only now read positions, so the browser lays the page out once */
  const e = quiet ? null : K[at - (inEd ? off : 0)]; if (e) { const c = inEd ? $('edw') : $('code'); if (e.offsetTop < c.scrollTop + 30 || e.offsetTop > c.scrollTop + c.clientHeight - 60) c.scrollTop = e.offsetTop - c.clientHeight / 2; }
  trace(n); $('now').scrollTop = 0; see(); wire(); if (moves) slide(old, st.frames.length); deep = st.frames.length;
}
/* keep the object that this step touched in view */
function see() { const m = $('mem'); if (m.scrollHeight <= m.clientHeight + 2) return; const t = m.querySelector('#heap .w, #heap .r')?.closest('.ob'); if (!t) return; const a = t.getBoundingClientRect(), b = m.getBoundingClientRect(), z = scale(m); if (a.top < b.top || a.bottom > b.bottom) m.scrollTop += a.height > b.height ? (a.top - b.top) / z - 8 : a.top < b.top ? (a.top - b.top) / z - 12 : (a.bottom - b.bottom) / z + 12; }
function fwd() {
  if (asking) return; const n = R.steps[S + 1]; if (!n) return stop();
  if ($('quiz').checked && n.kind === 'cond') { asking = true; stop(); const at = rows.findIndex(r => r.l.includes(n.line)); [...box().children].forEach((d, i) => { d.className = i === at - (inEd ? off : 0) ? 'on' : ''; if (d._s) d._s.c = null; }); $('now').innerHTML = `<p><b>Your turn, ${num(at)}:</b> will <code>${esc(n.csrc)}</code> be true? Use the values below.</p><div><button data-a="true">True</button><button data-a="false">False</button></div>${score[1] ? `<p>${score[0]} of ${score[1]} correct so far</p>` : ''}`; return; }
  go(S + 1); watched(); if (S === R.steps.length - 1) stop();
}
function stop() { clearInterval(timer); timer = 0; setIcon($('play'), 'play', 'Play'); }
function play() { if (timer) return stop(); if (!R.steps.length) return; if (S >= R.steps.length - 1) go(0); setIcon($('play'), 'pause', 'Pause'); timer = setInterval(fwd, +$('speed').value); }
function over() { if (!R.steps[S]) return; const d = R.steps[S].frames.length; let i = S + 1; while (i < R.steps.length - 1 && R.steps[i].frames.length >= d) i++; go(i); }

/* ---- growth lab ---- */
const WIDE = [2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32, 48, 64, 96, 128, 192, 256, 384, 512];
const fit2 = (t, P) => { const f = DSA.fitTo(t, P); if (t !== '2ⁿ') return f; const g = DSA.fitTo('1.6ⁿ', P); return g.err < f.err * .7 ? g : f; };
/* the same problem, every solution, one input size */
let W = null, wid = 0, noWorker = false; const waiting = new Map();
const boot = () => { if (W || noWorker) return; try { W = new Worker('labworker.js'); W.onmessage = e => { const f = waiting.get(e.data.id); waiting.delete(e.data.id); if (f) f.ok(e.data); }; W.onerror = () => { noWorker = true; W = null; const q = [...waiting.values()]; waiting.clear(); q.forEach(f => slow(f.t).then(f.ok)); }; } catch (e) { noWorker = true; } };
const rest = () => new Promise(r => setTimeout(r, 30));
/* no worker on this host: measure here, with a pause after each size */
async function slow(t) { const out = [], t0 = performance.now(), my = job; try { const p = t.cs ? DSA.cs.parse(t.src) : DSA.parse(t.src), c = t.bench ? DSA.withMain(p, t.bench) : p; for (const N of t.sizes) { await rest(); if (my !== job) return { out }; const r = DSA.run(c, { ...t.opt, N }); if (!r.ok) return { out, err: { n: N, type: r.error.type, msg: r.error.msg } }; out.push({ n: N, t: r.opsUsed, s: r.extra }); if (t.own && (r.opsUsed > 1.5e5 || performance.now() - t0 > 900)) break; } } catch (x) { return { out, err: { n: t.sizes[0], type: 'x', msg: x.message } }; } return { out }; }
const measure = t => { boot(); return noWorker ? slow(t) : new Promise(ok => { const id = ++wid; waiting.set(id, { ok, t }); W.postMessage({ ...t, id }); }); };
/* a new problem makes the old measurements useless, so stop them */
const cancel = () => { if (waiting.size && W) { W.terminate(); W = null; waiting.clear(); } };
async function bars(id) {
  if (L.ways.length < 2) return; const my = job, n = Math.min(64, ...L.ways.map(w => w.ns[w.ns.length - 1])), v = (await Promise.all(L.ways.map(w => measure({ src: w.src, bench: w.bench, sizes: [n], opt: { model: 'java', maxDepth: 1000 } })))).map(r => r.out[0]?.t || 0), m = Math.max(...v); if (id !== C || my !== job) return;
  $('bars').innerHTML = `<h3>All solutions at n = ${n}, in steps of work</h3>` + L.ways.map((w, i) => `<div class="${i === wi ? 'on' : ''}"><span>${esc(w.name)}</span><i style="width:${Math.max(.6, v[i] / m * 100)}%"></i><span>${v[i].toLocaleString('en-IN')}</span></div>`).join('') + '<p class="soft">Each solution gets an input that is hard for it, so compare the scale, not the exact counts.</p>';
}
function lab(wait = 150) {
  clearTimeout(labT); cancel(); const id = C, my = job, g = lang(), nat = native; $('charts').innerHTML = ''; $('bars').innerHTML = ''; const own = L === MINE || nat || inEd || (store.edits[ekey()] != null && src !== C.src), byBench = own && L !== MINE && !nat && !!C.bench, big = !own || byBench ? src : /\bN\b/.test(src) && !/\b(int|const|let|var)\s+N\b/.test(src) ? src : autoN(src, g), auto = own && !byBench && big !== src;
  if (!big) { $('labp').innerHTML = `To measure your own code, use <code>N</code> as the input size where you call it. For example: <code>${{ java: 'int[] a = new int[N];', cs: 'int[] a = new int[N];', js: 'const a = Array.from({ length: N }, (_, i) => i);', ts: 'const a = Array.from({ length: N }, (_, i) => i);' }[g]}</code> The page then runs it at many sizes and tells you which growth curve it matches. The last call from the ${g === 'js' || g === 'ts' ? 'top level' : 'main method'} is the one measured.`; return; }
  if (!cls && !(nat && g !== 'cs')) return; $('labp').textContent = 'Running the code at several sizes…';
  labT = setTimeout(async () => {
    let pts = [], bad = null; const t0 = performance.now();
    if (nat && g !== 'cs') for (const n of WIDE) { let q; try { q = await DSA.js.measure(big, g === 'ts', n); } catch (e) { return; } if (my !== job) return; if (!q.ok) { bad = { n, type: q.error.type, msg: q.error.msg }; break; } pts.push({ n, t: q.opsUsed, s: q.extra }); if (q.opsUsed > 1.5e5 || performance.now() - t0 > 2500) break; }
    else { const q = await measure({ src: big, cs: nat, bench: own && !byBench ? '' : C.bench, sizes: own ? WIDE : C.ns, own, opt: { ...OPT[nat ? 'cs' : cls ? g : 'java'], maxDepth: 1000, maxOps: own ? 4e5 : 1.5e6 } }); if (my !== job) return; pts = q.out; bad = q.err; }
    if (bad && bad.type !== 'limit' && !pts.length) { $('labp').textContent = `Could not measure at N = ${bad.n}: ${bad.msg}.`; return; }
    if (id !== C) return; if (pts.length < 4) { $('labp').textContent = 'The work grows too fast to measure at four sizes. That is usually O(2ⁿ) or O(n!).'; return; }
    const T = pts.map(p => ({ n: p.n, y: p.t })), M = pts.map(p => ({ n: p.n, y: p.s })), a = own || C.fit ? DSA.bestFit(T) : fit2(C.labT || C.time, T), b = own || C.fit ? DSA.bestFit(M) : DSA.fitTo(C.lab || C.space, M);
    $('labp').textContent = own ? `Your code ran at ${pts.length} sizes${auto ? ', with bigger inputs in place of your sample' : ''}. Closest match: time O(${a.name}), extra space O(${b.name}). This is a measurement for this input, not a proof. A different input can be worse.` : `The code just ran at ${pts.length} input sizes, using a hard case. Dots are counted, not theoretical. ${C.fit ? 'The line is the closest curve for this range, so it can differ from the formal limit.' : `The line is the O(${a.name}) curve.`}`;
    $('charts').innerHTML = `<div><h3>Time: steps of work, O(${a.name})</h3><svg id="c1" role="img" aria-label="Steps of work against n"></svg></div><div><h3>Space: extra bytes at the peak, O(${b.name})</h3><svg id="c2" role="img" aria-label="Extra bytes against n"></svg></div>`; chartData = [[T, a, 'c1'], [M, b, 'c2']]; if (editing) setO(`grows like <b>O(${a.name})</b> time, <b>O(${b.name})</b> extra space`); charts(); if (!own) bars(id);
  }, wait);
}
let chartData = [];
function charts() { for (const [p, f, id] of chartData) { const s = $(id); if (!s) continue; const W = s.clientWidth, H = 250, l = 4, r = 34, t = 26, b = 28, mx = p[p.length - 1].n, my = Math.max(...p.map(q => q.y), 1) * 1.05, X = n => l + n / mx * (W - l - r), Y = y => H - b - Math.max(0, y) / my * (H - t - b); let d = ''; for (let i = 0; i <= 80; i++) { const n = p[0].n + (mx - p[0].n) * i / 80; let y = f.at(n); if (f.name === 'n!') { const k = Math.floor(n), u = f.at(k), v = f.at(k + 1); y = u * (Math.max(1e-9, v / Math.max(1, u)) ** (n - k)); } d += (i ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(Math.min(y, my)).toFixed(1); } const z = p[p.length - 1], k = p[0], fm = v => v.toLocaleString('en-IN');
  s.innerHTML = `<path d="M${l} ${H - b}H${W - r}" stroke="var(--ink)"/><path d="${d}" fill="none" stroke="var(--pick)" stroke-width="2.5"/>${p.map(q => `<circle cx="${X(q.n)}" cy="${Y(q.y)}" r="5.5" fill="var(--now)" stroke="var(--ink)" stroke-width="1.5"><title>n = ${q.n}: ${fm(q.y)}</title></circle>`).join('')}<text x="${X(z.n) + 8}" y="${Y(z.y) - 12}" text-anchor="end">${fm(z.y)}</text>${k.y !== z.y ? `<text x="${X(k.n)}" y="${Y(k.y) - 13}">${fm(k.y)}</text>` : ''}<text x="${X(k.n)}" y="${H - 8}">${X(k.n) < 40 ? 'n = ' : ''}${k.n}</text><text x="${X(z.n)}" y="${H - 8}" text-anchor="end">n = ${fm(z.n)}</text>`; } }
/* ---- the hash map idea: on every problem where a map replaces the second loop ---- */
const usesMap = l => l.ways.some(w => w.time === 'n²') && l.ways.some(w => w.time === 'n' && /HashMap|HashSet/.test(w.src)), MAPS = LESSONS.filter(l => ['two-sum', 'contains-duplicate', 'group-anagrams', 'sliding-window', 'longest-consecutive', 'prefix-sum', 'copy-random-list', 'find-duplicate', 'build-tree', 'hashmap'].includes(l.id) && (usesMap(l) || l.id === 'hashmap'));
function idea() {
  $('idea').hidden = !MAPS.includes(L); if ($('idea').hidden) return; if (!$('idean')) $('idea').innerHTML = `<h2>Hash maps turn O(n²) into O(n)</h2><div class="cols"><div><h3>The slow way</h3><p>For each item, you go through the others to look for a match. That is a loop inside a loop.</p></div><div><h3>The trick</h3><p>Put each item in a map as you pass it. Then you don’t search. You ask the map “have I seen this?”, and the answer takes one step on average.</p></div><div><h3>What you pay</h3><p>Memory. The map can hold all n items, so extra space goes from O(1) to O(n).</p></div><div><h3>When it does not help</h3><p>When you need order, the nearest value or a range. Sorting or binary search fits better there. With very bad hash collisions a lookup can also be slow, but that is rare.</p></div></div>
  <div class="try"><label for="idean">Try it with <output id="ideao"></output> items</label><input type="range" id="idean" min="1" max="5" step="0.1" value="3"><div class="lim" id="ideab"></div><p class="soft" id="ideat"></p></div><h3>Problems that use this idea</h3><p class="chips"></p>`;
  const f = () => { const n = Math.round(10 ** +$('idean').value / 10) * 10 || 10, p = n * (n - 1) / 2, t = x => x < 1e5 ? 'less than a thousandth of a second' : x < 1e8 ? `about ${+(x / 1e8).toPrecision(1)} seconds` : `about ${NF.format(Math.round(x / 1e8))} seconds`; $('ideao').textContent = NF.format(n); $('ideab').innerHTML = `<div><span>Two loops</span><i style="width:100%"></i><span>${NF.format(p)} checks</span></div><div class="on"><span>Hash map</span><i style="width:${Math.max(.4, n / p * 100)}%"></i><span>${NF.format(n)} lookups</span></div>`; $('ideat').textContent = `The slow way does ${NF.format(Math.round(p / n))} times more work. At 10 crore simple steps per second it needs ${t(p)}, and the map ${t(n * 5)}. (One lookup is counted as 5 simple steps.)`; };
  $('idean').oninput = f; f(); $('idea').querySelector('.chips').innerHTML = MAPS.filter(l => l !== L).map(l => `<button data-l="${l.id}">${esc(l.title)}</button>`).join('');
}
/* ---- explanations ---- */
const LIM = [['1', 'any size', 100], ['log n', 'any size', 100], ['n', '10 crore', 80], ['n log n', '45 lakh', 66], ['n²', '10,000', 40], ['n³', '464', 27], ['2ⁿ', '26', 14], ['n!', '11', 10]];
const GROW = { '1': 'The work does not depend on the input size.', 'log n': 'Each step throws away half of what is left.', n: 'Each item is handled a fixed number of times.', 'n log n': 'Sorting costs n log n, and the rest is smaller.', 'n²': 'For each item, the code goes through the items again. Double the input and the work grows four times.', 'n³': 'Three levels of repeated work. Double the input and the work grows eight times.', '2ⁿ': 'Each step can branch in two or more ways, so every extra item multiplies the work.', 'n!': 'n choices, then n − 1, then n − 2. It explodes after about 11 items.' };
const ROOM = { '1': 'Only a few variables, whatever the input size.', 'log n': 'One stack frame for each halving.', n: 'The extra memory, on the heap or in stack frames, grows with the input.', 'n²': 'A full table with a row and a column for each item.', '2ⁿ': 'The output itself has about 2ⁿ entries.', 'n!': 'The output itself has n! entries.' };
function why() {
  $('lim').innerHTML = LIM.map(([c, t, w]) => `<div class="${c === C.time ? 'on' : ''}"><span>O(${c})</span><i style="width:${w}%"></i><span>${t}</span></div>`).join('');
  $('why').hidden = L === MINE; if (L === MINE) return; const seq = ROAD.flatMap(r => r.ids), nx = byId(seq[seq.indexOf(L.id) + 1]), v = L.vs && byId(L.vs), c = (h, t) => `<div><h3>${h}</h3><p>${esc(t)}</p></div>`;
  const main = !!C.id, nw = L.ways[wi + 1], pre = (w, x) => (w ? w + '. ' : '') + (x || '');
  $('why').innerHTML = `<h2>${esc(C.name)}: why it works and what it costs</h2><div class="cols">${c('The idea', main ? L.idea : C.note)}${main || C.timeNote ? c(`Time: ${bigT(C)}`, pre(C.timeNote, main ? L.why : '')) : c(`Time: ${bigT(C)}`, GROW[C.time])}${main || C.spaceNote ? c(`Space: ${bigS(C)}`, pre(C.spaceNote, main ? L.mem : '')) : c(`Space: ${bigS(C)}`, ROOM[C.space])}${main ? c('Common mistake', L.trap) : ''}${nw ? `<div><h3>Next solution</h3><button data-w="${wi + 1}">${esc(nw.name)}, ${bigT(nw)}</button></div>` : ''}${L.practice ? `<div><h3>Practise next</h3><p>${L.practice.map(esc).join(', ')}</p></div>` : ''}${!nw && nx ? `<div><h3>Next problem</h3><button data-l="${nx.id}">${esc(nx.title)}</button></div>` : ''}${v ? `<div><h3>Compare</h3><button data-l="${v.id}">${esc(v.title)}</button></div>` : ''}</div><div class="real"><h2>Where this runs in real life</h2><div class="cols">${L.real.map(r => c(esc(r[0]), r[1])).join('')}</div></div>`;
}
/* ---- events ---- */
addEventListener('click', e => { const b = e.target.closest('button'), r = e.target.closest('.ref'); if (r) { const t = $('o' + r.dataset.r); if (t) { t.scrollIntoView({ block: 'nearest' }); t.classList.add('hi'); setTimeout(() => t.classList.remove('hi'), 900); } } if (!b) return; if (b.dataset.sec) { const k = b.dataset.sec; drawer(false); if (k === 'home') home(1); else if (k === 'dsa') goDsa(); else concept(k, 1); return; } if (b.dataset.st) { drawer(false); concept(page, 0, b.dataset.st); $('home').querySelector('.stop')?.scrollIntoView(); return; } if (b.dataset.idea) { if (b.dataset.from && !store[b.dataset.from]) { store[b.dataset.from] = 1; save(); } drawer(false); concept(b.dataset.idea, 1); return; } if (b.dataset.bo) { drawer(false); concept('bigo', 1, { kind: b.dataset.bo, k: b.dataset.k }); return; } if (b.dataset.do) { const k = b.dataset.do, w = k === 'a' ? 0 : bestI(); if (k === 'a' || k === 'b') { open(L, 0, w); play(); } if (k === 'c') writeIt(); if (k === 'd') $('lc').click(); if (k === 'e') $('solved').click(); return; } if (b.dataset.l) { drawer(false); if (b.closest('#home, #todo')) scrollTo(0, 0); if (b.closest('#list') && scrollY > 200) scrollTo(0, 0); open(byId(b.dataset.l), 1); if (b.closest('#why')) $('work').scrollIntoView(); } if (b.dataset.c || b.dataset.g) nav(b.getAttribute('aria-expanded') === 'true' ? -1 : b.dataset.c || +b.dataset.g); if (b.dataset.m) { store.mode = b.dataset.m; save(); nav(); } if (b.dataset.w) { open(L, 0, +b.dataset.w); if (b.closest('#why')) $('work').scrollIntoView(); } if (b.dataset.g2) { keep(); const k = b.dataset.g2, was = editing && $('ed').value.trim() === '', at = native || store.edits[ekey(k)] != null ? undefined : S; store.lang = k; save(); langs(); $('err').hidden = true; showEdit(false); compile(at).then(() => { $('reset').hidden = store.edits[ekey(k)] == null; if (was) $('edit').click(); }); } if (b.dataset.a) { const n = R.steps[S + 1], ok = String(n.cond) === b.dataset.a; score[1]++; if (ok) score[0]++; verdict = ok ? 'Correct.' : `Not this time. It is ${n.cond}.`; go(S + 1); $('next').focus({ preventScroll: true }); } });
$('lc').addEventListener('click', () => { store.todo[L.id] = (store.todo[L.id] || 0) | 8; save(); todo(); });
$('trace').onclick = e => { const b = e.target.closest('[data-step]'); if (!b || asking) return; stop(); go(+b.dataset.step); }; $('view').onclick = e => { const b = e.target.closest('button'); if (b) view(b.dataset.v === 'detail' ? 1 : 0, 1); };
$('menu').onclick = $('menu2').onclick = () => wide.matches ? side(true, 1) : drawer(true); $('shut').onclick = () => wide.matches ? side(false, 1) : drawer(false); $('shade').onclick = () => drawer(false); wide.onchange = () => drawer(false); addEventListener('keydown', e => { if (e.key === 'Escape') drawer(false); }); $('mem').addEventListener('scroll', wire, { passive: true });
document.querySelectorAll('[data-i]').forEach(b => setIcon(b, b.dataset.i, b.textContent.trim())); $('find').oninput = () => nav();
$('solved').onclick = () => { store.done = okId(L) ? store.done.filter(i => i !== L.id) : [...store.done, L.id]; save(); mark(); nav(); todo(); if (okId(L)) { did('solved'); CLOCK.solved(L.id); } else { const d = store.days[today()]; if (d && d[L.id]) { d[L.id] &= ~4; if (!d[L.id]) delete d[L.id]; save(); } send({ kind: 'unsolved', lesson: L.id }); } };
$('mine').onclick = () => { drawer(false); open(MINE, 1); showEdit(true); $('ed').focus(); $('ed').select(); };
$('edit').onclick = () => { stop(); $('err').hidden = true; if (!editing) { showEdit(true); $('ed').focus(); $('ed').setSelectionRange(0, 0); $('edw').scrollTop = 0; return; } delete store.draft; save(); DSA.js.stop(); showEdit(false); compile(); };
const langs = () => { $('langs').innerHTML = Object.entries(LANG).map(([k, t]) => `<button data-g2="${k}" aria-pressed="${k === (store.lang || 'java')}">${t}</button>`).join(''); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(rows.map(r => r.t).join('\n') + '\n'); setIcon($('copy'), 'check', 'Copied'); } catch (e) { setIcon($('copy'), 'alert', 'Could not copy'); } setTimeout(() => { setIcon($('copy'), 'copy'); }, 1500); };
/* the first moment this line changed something, or else the first moment it had run. If the cursor is on a line that does not run, use the line above it */
function stepAt(line) { const map = new Map(), sure = new Set(); R.steps.forEach((x, i) => { if (x.kind === 'call' || sure.has(x.line)) return; const did = x.wrote.length || x.touch.some(t => t.w) || x.kind === 'ret'; if (did) sure.add(x.line); if (did || !map.has(x.line)) map.set(x.line, i); }); for (let k = line + off; k >= off; k--) { const l = rows[k]?.l; if (l) for (const x of l) if (map.has(x)) return map.get(x); } const f = R.steps.findIndex(x => x.kind === 'call' && x.frames.length > 1 && !x.frames[x.frames.length - 1].name.startsWith('new ')); return Math.max(0, f); }
/* the most common reason for half-typed code: a bracket that is still open */
function openAt(s) { const st = [], P = { ')': '(', ']': '[', '}': '{' }, L1 = s.split('\n'), pad = n => /^\s*/.exec(L1[n - 1] || '')[0].length; let line = 1, odd = null; /* a } further left than the line of its { means that { has lost its own } */ for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '\n') line++; else if (c === '/' && s[i + 1] === '/') { while (i + 1 < s.length && s[i + 1] !== '\n') i++; } else if (c === '/' && s[i + 1] === '*') { while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) { if (s[i] === '\n') line++; i++; } i++; } else if (c === '"' || c === "'" || c === '`') { i++; while (i < s.length && s[i] !== c && (c === '`' || s[i] !== '\n')) { if (s[i] === '\\') i++; if (s[i] === '\n') line++; i++; } if (s[i] === '\n') line++; } else if ('([{'.includes(c)) st.push([c, line]); else if (P[c]) { const o = st[st.length - 1]; if (!o || o[0] !== P[c]) return o || null; if (!odd && c === '}' && L1[line - 1].trim()[0] === '}' && pad(line) < pad(o[1])) odd = o; st.pop(); } } return st.length ? odd || st.pop() : null; }
const curLine = () => $('ed').value.slice(0, $('ed').selectionStart).split('\n').length - 1;
function perf() {
  const X = R.steps; if (!X.length || !editing) return; const e = X[X.length - 1]; let b = 0, d = 0, hl = 0, hn = 0; for (const x of X) { if (x.bytes > b) b = x.bytes; if (x.frames.length > d) d = x.frames.length; } for (const k in e.hit) if (e.hit[k] > hn) { hn = e.hit[k]; hl = +k; }
  const cut = R.error && R.error.type === 'limit', was = start0 != null && start0 !== e.ops && !cut ? ` <small>was ${NF.format(start0)}</small>` : '', at = rows.findIndex(r => r.l.includes(hl)); $('perf').hidden = false;
  $('perf').innerHTML = `<span><b>${cut ? 'over ' : ''}${NF.format(e.ops)}</b> steps of work${was}</span>${plain() ? '' : `<span><b>${NF.format(b)}</b> bytes at the peak</span><span><b>${d}</b> deep stack</span>`}${hn > 1 && at >= 0 ? `<span>busiest: <b>${num(at)}</b>, ran ${NF.format(hn)} times</span>` : ''}<span id="perfo">${perfO}</span>`;
}
const setO = t => { perfO = t; if ($('perfo')) $('perfo').innerHTML = t; };
async function live() {
  const g = lang(), s = $('ed').value, my = ++job; clearTimeout(labT); cancel(); DSA.js.stop(); let full, c = null, ix, r, noRet = '';
  if (!s.trim()) { start0 = null; $('err').hidden = true; $('tip').hidden = false; $('tip').textContent = 'Start typing. The code runs as soon as it is complete.'; return; }
  try {
    if (g === 'java' || g === 'cs') { full = g === 'java' ? DSA.addMain(s) : DSA.cs.prepare(s); c = g === 'java' ? DSA.parse(full) : DSA.cs.parse(full); ix = DSA.indexVars(c); r = DSA.run(c, { ...OPT[g], trace: true, maxSteps: 9000, maxMs: 350, lax: n => { noRet = n; } }); }
    else { await DSA.js.need(); if (my !== job) return; full = DSA.js.prepare(s, g === 'ts'); r = await DSA.js.run(full, g === 'ts', { ms: 3000 }); if (my !== job) return; ix = r.idx; }
    if (r.error && r.error.type === 'unsupported') throw new DSA.Unsupported(r.error.msg, r.error.line); if (!r.steps.length) throw new DSA.Unsupported(r.error?.msg === 'time' ? 'This runs for too long. Check for a loop that never finishes' : 'Nothing has run yet');
  } catch (e) {
    if (my !== job || !editing) return; if (!(e instanceof DSA.Unsupported)) console.error(e); clearTimeout(errT);
    errT = setTimeout(() => { if (my !== job || !editing) return; const n = e.line && full == null ? e.line : e.line && full ? e.line - Math.max(0, full.slice(0, Math.max(0, full.indexOf(s.trimEnd()))).split('\n').length - 1) : 0; $('err').hidden = false; const br = !full || e.line ? openAt(s) : null; $('err').textContent = br ? `The “${br[0]}” on line ${br[1]} is not closed yet.` : `${n > 0 && n <= typed ? `Line ${n}: ` : ''}${e.message}.`; $('tip').hidden = !R.steps.length; $('tip').textContent = 'The panel shows your last complete version.'; $('stage').classList.add('old'); }, 700);
    return;
  }
  clearTimeout(errT); const p = full.indexOf(s.trimEnd()); off = p > 0 ? full.slice(0, p).split('\n').length - 1 : 0; inEd = true; stop();
  src = full; native = g !== 'java'; cls = c; idx = ix; R = r; rows = full.replace(/\s+$/, '').split('\n').map((t, i) => ({ t, l: [i + 1] })); liveOk = s; asking = false; $('stage').classList.remove('old');
  const lim = R.error && R.error.type === 'limit'; $('err').hidden = !lim; if (lim) $('err').textContent = `Stopped after ${NF.format(R.steps.length)} steps. Check for a loop that never finishes, or use a smaller input.`;
  const add = p >= 0 && full.trim() !== s.trim() ? (full.slice(0, p) + full.slice(p + s.trimEnd().length)).split('\n').map(t => t.trim()).filter(t => /^[\w\[\]<>,: ]+ = .*;$/.test(t) && !/^this\.|^(int|boolean|String|var|const) answer|^[\w\[\]<>]+ answer /.test(t)).slice(0, 3) : []; $('tip').hidden = !add.length && !noRet; $('tip').textContent = (add.length ? 'Runs with this sample input: ' + add.join(' ') + ' ' : '') + (noRet ? `${noRet} has no return yet, so the page uses an empty value.` : '');
  $('memo').textContent = MEMO[g]; $('seek').max = R.steps.length - 1; go(stepAt(curLine()), true); if (keysN >= 20 && !(R.error && R.error.type === 'limit')) { if (L !== MINE && !((store.todo[L.id] || 0) & 4)) { store.todo[L.id] = (store.todo[L.id] || 0) | 4; todo(); } did('coded'); } setO(''); if (start0 == null && L !== MINE && !lim) start0 = R.steps[R.steps.length - 1].ops; perf(); lab(1200);
}
/* runs again when typing pauses */
function typing(ms = 280) { keysN++; ink(); job++; clearTimeout(liveT); clearTimeout(errT); clearTimeout(labT); liveT = setTimeout(live, ms); store.draft = [ekey(lang()), $('ed').value]; clearTimeout(typing.t); typing.t = setTimeout(save, 400); }
/* moves your unsaved code into the saved code of this language, for example before you open another language */
const keep = () => { if (editing && liveOk && liveOk === $('ed').value) { store.edits[ekey(lang())] = src; delete store.draft; save(); } };
/* swaps the sample input for bigger inputs, so the page can measure growth without any change from you */
function autoN(s, g) {
  if (/\b(int|const|let|var)\s+N\b/.test(s)) return null; const js = g === 'js' || g === 'ts', L0 = s.split('\n'), main = L0.findIndex(t => /\bvoid\s+main\s*\(|\bstatic\s+[\w<>\[\] ]+\s+Main\s*\(/.test(t)); if (g === 'java' && main < 0) return null; let hit = 0;
  const val = (v, z) => { const a = v.split(',').map(Number); return a.every((x, i) => !i || x >= a[i - 1]) ? `${z} * 2 + 1` : `(${z} * 7919 + 13) % (N * 3 + 1)`; };
  const out = L0.map((t, i) => { if (main >= 0 ? i <= main : /^\s/.test(t)) return t; const m = /^(\s*)(?:const|let|var|int\[\]|string|String|int)\s+(\w+)(?:\s*:\s*[\w\[\]]+)?\s*=\s*(.+?);?\s*$/.exec(t);
    if (m) { const [, d, n, v] = m, a = /^(?:new\s*(?:int)?\s*\[\]\s*)?[\[{]\s*(-?\d+(?:\s*,\s*-?\d+)+)\s*[\]}]$/.exec(v), q = /^"([^"\\]{2,})"$|^'([^'\\]{2,})'$/.exec(v);
      if (a) { hit++; return js ? `${d}const ${n} = Array.from({ length: N }, (_, z) => ${val(a[1], 'z')});` : `${d}int[] ${n} = new int[N]; for (int z_ = 0; z_ < N; z_++) ${n}[z_] = ${val(a[1], 'z_')};`; }
      if (q) { hit++; return js ? `${d}const ${n} = Array.from({ length: N }, (_, z) => String.fromCharCode(97 + z % 26)).join('');` : `${d}${g === 'cs' ? 'string' : 'String'} ${n} = ""; for (int z_ = 0; z_ < N; z_++) ${n} += (char)('a' + z_ % 26);`; }
      if (n === 'target' && /^-?\d+$/.test(v)) return t.replace(/=\s*-?\d+/, '= -1'); }
    return js ? t.replace(/\[\s*(-?\d+(?:\s*,\s*-?\d+){2,})\s*\]/, (x, a) => { hit++; return `Array.from({ length: N }, (_, z) => ${val(a, 'z')})`; }) : t; });
  return hit ? out.join('\n') : null;
}
const runEd = async () => {
  clearTimeout(liveT); clearTimeout(errT); DSA.js.stop();
  let s = $('ed').value; const was = lang(), g = detect(s); tip = ''; if (g !== was) { store.lang = g; langs(); tip = `This looks like ${LANG[g]}, so it runs in the ${LANG[g]} tab.`; }
  try { if (g === 'java') s = DSA.addMain(s); else if (g === 'cs') s = DSA.cs.prepare(s); else { await DSA.js.need(); s = DSA.js.prepare(s, g === 'ts'); } } catch (e) { if (!(e instanceof DSA.Unsupported)) console.error(e); fail(e.message, e.line); return; }
  store.edits[ekey(g)] = s; delete store.draft; save(); $('ed').value = s; ink(); if (await compile()) showEdit(false);
};
$('run').onclick = runEd; $('reset').onclick = () => { delete store.edits[ekey(lang())]; if (L === MINE) for (const q of ['js', 'ts']) if (/[jt]s/.test(lang())) delete store.edits[ekey(q)]; delete store.draft; save(); open(L, 0, wi); };
$('ed').oninput = e => { if (e.inputType === 'insertFromPaste') { if (L === MINE) start0 = null; const g = detect($('ed').value); if (g !== lang()) { store.lang = g; langs(); $('ed').setAttribute('aria-label', LANG[g] + ' code editor'); } keysN += 20; typing(30); } else typing(); };
/* small helps that keep half-typed code complete: closing brackets, and indents after Enter */
const PAIR = { '(': ')', '[': ']', '{': '}' }, put = t => document.execCommand('insertText', false, t);
$('ed').onkeydown = e => {
  const T = $('ed'), a = T.selectionStart, b = T.selectionEnd, v = T.value, next = v[b] || '', prev = v[a - 1] || ''; if (e.isComposing) return;
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); return void runEd(); } if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (PAIR[e.key] && a === b && (!next || /[\s)\]};,]/.test(next))) { e.preventDefault(); put(e.key + PAIR[e.key]); T.setSelectionRange(a + 1, a + 1); }
  else if (/^[)\]}]$/.test(e.key) && a === b && next === e.key) { e.preventDefault(); T.setSelectionRange(a + 1, a + 1); }
  else if (e.key === 'Backspace' && a === b && PAIR[prev] && PAIR[prev] === next) { e.preventDefault(); T.setSelectionRange(a - 1, a + 1); document.execCommand('delete'); }
  else if (e.key === 'Enter') { e.preventDefault(); const pad = /^[ \t]*/.exec(v.slice(v.lastIndexOf('\n', a - 1) + 1, a))[0], more = /[{(\[]/.test(prev) ? '    ' : ''; if (more && PAIR[prev] === next) { put('\n' + pad + more + '\n' + pad); const c = a + 1 + pad.length + 4; T.setSelectionRange(c, c); } else put('\n' + pad + more); }
  else if (e.key === 'Tab' && !e.shiftKey && !T._esc) { e.preventDefault(); put('    '); }
  T._esc = e.key === 'Escape'; /* Escape, then Tab, leaves the editor */
};
/* moving the cursor shows the memory at that line */
let last = -1; document.addEventListener('selectionchange', () => { if (!inEd || document.activeElement !== $('ed') || !R.steps.length || $('ed').value !== (liveOk || $('ed').value) || timer) return; const k = curLine(); if (k === last) return; last = k; go(stepAt(k), true); });
$('next').onclick = () => { stop(); fwd(); }; $('prev').onclick = () => { stop(); go(S - 1); }; $('first').onclick = () => { stop(); go(0); }; $('last').onclick = () => { stop(); go(R.steps.length - 1); }; $('play').onclick = play; $('over').onclick = () => { stop(); over(); };
let want = null, frame = 0; const drag = () => { frame = 0; if (want != null) { const w = want; want = null; go(w); frame = requestAnimationFrame(drag); } };
$('seek').oninput = e => { stop(); want = +e.target.value; if (!frame) drag(); }; $('speed').onchange = () => { if (timer) { stop(); play(); } };
addEventListener('keydown', e => { if (/TEXTAREA|SELECT|INPUT|BUTTON/.test(e.target.tagName) && !(e.target.tagName === 'BUTTON' && e.key.startsWith('Arrow'))) return; if (e.key === 'ArrowRight') { e.preventDefault(); stop(); fwd(); } if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(S - 1); } if (e.key === ' ') { e.preventDefault(); play(); } });
const hi = on => e => { const r = e.target.closest?.('.ref'); if (r) $('o' + r.dataset.r)?.classList.toggle('hi', on); }; $('stage').addEventListener('mouseover', hi(true)); $('stage').addEventListener('mouseout', hi(false));
new ResizeObserver(wire).observe($('memin')); let cw = 0; new ResizeObserver(() => { const w = $('charts').clientWidth; if (w !== cw) { cw = w; charts(); } }).observe($('charts'));
addEventListener('hashchange', () => { if (location.hash === '#start') return home(); const w = Object.keys(HASHES).find(k => HASHES[k] === location.hash); if (w) return page === w ? 0 : concept(w); const l = byId(location.hash.slice(1)); if (l && l !== L) open(l); });
if (document.fonts) document.fonts.ready.then(wire);
/* the stopwatch. Times that another tab saved are taken over, so one tab does not delete the times of the other */
const PLACE = { bigo: 'Time and space complexity', hashing: 'Arrays, Map and Set', backend: 'Backend', system: 'System design', study: 'General study', 'my-code': 'My own code' }; new MutationObserver(() => CLOCK.moved()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { store.times = JSON.parse(e.newValue).times || {}; CLOCK.redraw(); } catch (x) { } });
CLOCK.init({ store, save, where: () => page || (document.body.classList.contains('home') ? '' : L === MINE ? 'my-code' : L.id), name: id => PLACE[id] || LESSONS.find(l => l.id === id)?.title || id });
view(store.detail); langs(); const d0 = store.draft; { const h = byId(location.hash.slice(1)), was = store.last; open(h || byId(store.last) || byId(ROAD[0].ids[0])); if (!h) { store.last = was; save(); const w = Object.keys(HASHES).find(k => HASHES[k] === location.hash); if (w) concept(w); else home(); } }
if (d0 && d0[0] === ekey(lang()) && d0[1].trim() !== rows.map(r => r.t).join('\n').trim()) { showEdit(true); $('ed').value = d0[1]; typing(); }
if (location.protocol.startsWith('http')) account();
}
