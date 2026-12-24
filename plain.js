/* The simple view: turns one recorded step into short sentences without bytes, addresses, stack or heap.
   test/plain-check.cjs runs it on every step of every solution and looks for technical words that slip through. */
(function (root) {
'use strict';
const isList = o => !!o.cells, KIND = o => o.kind === 'sb' ? 'text' : o.ents ? (o.isSet || o.kind === 'set' ? 'set' : o.kind === 'map' ? 'map' : 'map') : o.kind === 'stack' ? 'stack' : o.kind === 'deque' ? 'queue' : o.kind === 'pq' ? 'heap' : isList(o) ? 'list' : 'object';
const all = st => { const m = {}; for (const o of st.heap) if (!m[o.id] || m[o.id].dead) m[o.id] = o; return m; };
const lit = (v, A, d = 0) => !v || v.k === 'unset' ? 'empty' : v.k === 'null' ? 'null' : v.k === 'str' ? JSON.stringify(v.s.length > 24 ? v.s.slice(0, 22) + '…' : v.s) : v.k === 'char' ? `'${v.s}'` : v.k === 'ref' ? desc(A[v.id], A, d) : v.s;
function desc(o, A, d = 0) {
  if (!o) return 'an object'; if (o.kind === 'sb') return JSON.stringify(o.s);
  if (o.cells) { const n = o.cells.length; if (!n) return 'an empty list'; if (d > 1) return `a list of ${n}`; return `[${o.cells.slice(0, 6).map(c => lit(c, A, d + 1)).join(', ')}${n > 6 ? ', …' : ''}]`; }
  if (o.ents) return o.ents.length ? `a ${KIND(o)} with ${o.ents.length} item${o.ents.length > 1 ? 's' : ''}` : `an empty ${KIND(o)}`;
  const f = o.fields.filter(q => ['int', 'long', 'double', 'str', 'char', 'x'].includes(q.v.k) && q.v.s !== 'undefined')[0]; return f ? `${o.title} ${f.v.s}` : `a ${o.title}`;
}
const END = { 'So the loop body runs.': 'So the loop goes on.', 'So the loop stops.': 'So the loop ends.', 'So the if block runs.': 'So do the lines inside the if.', 'So the if block is skipped.': 'So skip the lines inside the if.', 'So it goes to else.': 'So go to the else part.' };
/* "i < n means 0 < 5, which is true. So the loop body runs." becomes "i < n? 0 < 5, yes. So the loop goes on." */
function ask(t) {
  let end = ''; const o = [], b = t.replace(/ ?So [^.]+\.$/, e => { end = END[e.trim()] || e.trim(); return ''; });
  b.replace(/\s*(?:((?:(?! is (?:true|false)[.,]).)+?) means (.+?), which is (true|false)\.|(The right side of \S+ was never checked\.)|(.+?) is (true|false)\.(?=\s|$)|(.+?) is (.+?), which counts as (true|false)\.)/g, (m, q, v, r, rest, q2, r2, q3, v3, r3) => { o.push(q ? `${q}? ${/[!=]==/.test(q) ? v.replace(/ ([!=]=) /, ' $1= ') : v}, ${r === 'true' ? 'yes' : 'no'}.` : rest ? 'The rest needs no check.' : q2 ? `${q2}? ${r2 === 'true' ? 'Yes' : 'No'}.` : `${q3}? It is ${v3}, so ${r3 === 'true' ? 'yes' : 'no'}.`); return ''; });
  return (o.length ? o : [b]).concat(end).join(' ').trim();
}
const save = (w, b, to) => { const i = b.lastIndexOf(' → '); return i < 0 ? `${w} ${b}${to ? ` in ${to}` : ''}.` : w === 'Change' ? `Change ${b.slice(0, i)} to ${b.slice(i + 3)}.` : `Save ${b.slice(0, i)} with the value ${b.slice(i + 3)}${to ? `, in ${to}` : ''}.`; };
const RULES = [
  [/^(Call|Constructor call|The JVM starts|The script starts|.* is finished\. )/, null], [/^(\S+) is (?:a local on the stack|a variable in this frame)\. It holds only the address (0x[0-9A-F]+)\..*$/, (m, a, b) => `${a} is ${b}.`], [/^More than \d+% full/, null], [/^First (add|entry):/, null], [/^The table (is|was) full/, null], [/^(Backing array|The block for the items) is full/, null], [/^Read (.+) → (.+)$/, (m, a, b) => ['read', `${a} is ${b.replace(/\.$/, '')}.`]],
  [/^(.+?): adds (.+?) at the end\..*$/, (m, a, b) => `Add ${b} at the end of ${a}.`], [/^(.+?): removes (.+?) from the (end|front)\..*$/, (m, a, b, c) => `Remove ${b} from the ${c} of ${a}.`], [/^(.+?): stores (.+?)\. O\(1\).*$/, (m, a, b) => save('Save', b, a)], [/^(.+?): removes (.+)$/, (m, a, b) => `Remove ${b.replace(/\.$/, '')} from ${a}.`],
  [/^New (?:local|variable) (\S+) = (.+?)(, stored directly in .*)?\.?$/, (m, a, b) => `${a} is ${b}.`],
  [/^(.+?) now (?:points to|holds) (null|0x[0-9A-F]+)\..*$/, (m, a, b) => `${a} is now ${b}.`], [/^(.+?): (.+) → (.+)$/, (m, a, b, c) => b + '.' === c ? `${a} stays ${c}` : b === 'undefined' ? `${a} is now ${c}` : `${a} changes from ${b} to ${c}`],
  [/^(\S+)\(…\) handed back (.+?) and its frame was popped\.$/, (m, a, b) => `${a} gave back ${b}.`], [/^Return (.+)\. \S+’s frame is about to be popped\.$/, null], [/^Return: /, null],
  [/^Loop takes item (\d+) of (\d+): (.+)$/, (m, a, b, c) => `Next item, ${a} of ${b}: ${c}`], [/^Loop takes the next item: (.+)$/, (m, a) => `Next item: ${a}`], [/^No items left, so the loop ends\.$/, m => 'No items are left, so the loop ends.'],
  [/^(Stores|Updates) (.+?) in (?:bucket|the) .*$/, (m, a, b) => save(a === 'Stores' ? 'Save' : 'Change', b)], [/^(Stores|Updates) (.+?)\. O\(.*$/, (m, a, b) => save(a === 'Stores' ? 'Save' : 'Change', b)], [/^Looks for (.+?) in (?:bucket [^:]*|[^:]*): (found|not there)\.$/, (m, a, b) => `Is ${a} there? ${b === 'found' ? 'Yes' : 'No'}.`], [/^Looks for (.+?) in (.+)$/, (m, a) => `Look for ${a}.`],
  [/^Adds (.+?) at the (.+?)\. .*$/, (m, a, b) => `Add ${a} at the ${b}.`], [/^Removes the last item (.+?)\. .*$/, (m, a) => `Remove the last item, ${a}.`], [/^Removes (?:key )?(.+?)(?: from the (.+?))?\. .*$/, (m, a, b) => `Remove ${a}${b ? ` from the ${b}` : ''}.`],
  [/^Looks at (.+?) without removing it\..*$/, (m, a) => `Look at ${a}, but leave it there.`], [/^Heap insert: (.+?) starts at .*$/, (m, a) => `Add ${a}. The heap keeps the first one on top.`], [/^Takes the root (.+?)\. .*$/, (m, a) => `Take the top one, ${a}.`],
  [/^Library sort: .*? (\d+) items.*$/, (m, a) => `Sort the ${a} items.`], [/^\S+ sorts (\d+) items.*$/, (m, a) => `Sort the ${a} items.`], [/^(\S+) looks at (\d+) items\..*$/, (m, a, b) => `${a} goes through ${b} items.`], [/^Fills (\d+) slots with (.+?)\. .*$/, (m, a, b) => `Fill all ${a} places with ${b}.`], [/^Copies (\d+) items.*$/, (m, a) => `Copy ${a} item${a === '1' ? '' : 's'}.`], [/^The range copies (\d+) items\..*$/, (m, a) => `Copy ${a} items.`], [/^substring copies .*$/, () => 'Take a part of the text.'],
  [/^Checks items one by one: (\d+) looked at\..*$/, (m, a) => `Go through the items one by one: ${a} looked at.`], [/^Inserts at index (\d+): .*$/, (m, a) => `Put it at position ${a}. The later items move right.`], [/^Index (\d+): (.+) → (.+)$/, (m, a, b, c) => `Position ${a} changes from ${b} to ${c}`], [/^Reads index (\d+) → (.+)$/, (m, a, b) => ['read', `Position ${a} holds ${b}`]], [/^Falls back to the default (.+)$/, (m, a) => `It is not there, so use ${a}`],
  [/^Appends (.+?) to .*$/, (m, a) => `Add ${a} to the text.`], [/^Prints (.+)$/, (m, a) => `Print ${a}`], [/^switch looks for (.+)$/, (m, a) => `Find the case for ${a}`], [/^(.+?) → ('.*)$/, (m, a, b) => ['read', `${a} is ${b}`]],
  [/^break: .*$/, () => 'Leave the loop now.'], [/^continue: .*$/, () => 'Skip to the next round of the loop.'],
];
const TECH = /bytes|\bbucket|\bslots?\b|0x[0-9A-F]|\baddress|\bframes?\b|\bpopped|\bJVM\b|\bO\(|\breference\b|buffer|allocat/;
function say(st) {
  const A = all(st), F = st.frames, f = F[F.length - 1], out = [], reads = [], by = {}; for (const o of st.heap) if (!o.dead || !by[hex(o.addr)]) by[hex(o.addr)] = o;
  const un = t => t.replace(/(?:reference )?(0x[0-9A-F]+)/g, (m, h) => desc(by[h], A)), args = q => q.vars.filter(v => !(v.n === 'args' && /^main$/i.test(q.m || q.name))).map(v => `${v.n} = ${lit(v.v, A)}`).join(', ');
  const nameOf = o => { const v = o && f && f.vars.find(v => v.v.k === 'ref' && v.v.id === o.id); return v && v.n; };
  if (st.kind === 'error') return [un(st.notes.map(n => n.t).join(' '))];
  if (st.kind === 'call') { const a = f ? args(f) : ''; if (!f || F.length < 2 && !f.name.startsWith('new ')) return ['The program starts.']; if (f.name.startsWith('new ')) return [`Make a ${f.name.replace(/^new /, 'new ')}${a ? ` with ${a}` : ''}.`]; return [`Start ${f.name}${a ? ` with ${a}` : ''}.`]; }
  for (const n of st.notes) {
    let t = n.t, m;
    if ((m = /^Heap: (?:a new empty .+? at|a new (\S+?)(?: object)?,? .*?at|(.+?) takes .*)/.exec(t))) { const h = /at (0x[0-9A-F]+)/.exec(t), o = h ? by[h[1]] : st.heap.filter(o => o.cells && !o.dead && o.title === m[2]).pop(); if (!o || (o.kind === 'obj' && st.notes.length > 1)) continue; const nm = nameOf(o); const what = o.ents || o.cells ? (o.ents ? o.ents.length : o.cells.length) ? `a ${KIND(o)} of ${(o.ents || o.cells).length} item${(o.ents || o.cells).length > 1 ? 's' : ''}` : `an empty ${KIND(o)}` : o.kind === 'sb' ? 'an empty text to build' : `a new ${o.title}`; out.push(`Make ${what}${nm ? `, called ${nm}` : ''}.`); continue; }
    if (/^Heap: /.test(t)) continue; if (/ means .+, which is (true|false)\./.test(t) || st.kind === 'cond' && /So (the|it) /.test(t)) { out.push(ask(un(t))); continue; }
    let r = t; for (const [re, fn] of RULES) if ((m = re.exec(t))) { r = fn && fn(...m); break; } if (!r) continue; const rd = Array.isArray(r); r = un(rd ? r[1] : r).replace(/ of (Array|Map|Set)\.$/, '.').replace(/,? in (Array|Map|Set)\.$/, '.'); if (!/[.!?…)]$/.test(r)) r += '.'; if (TECH.test(r) || (m = /^(\S+) is /.exec(r)) && out.some(x => x.endsWith(`, called ${m[1]}.`))) continue; (rd ? reads : out).push(r);
  }
  if (st.kind === 'ret') { const v = f && f.ret; if (f && f.name.startsWith('new ')) out.push(`The new ${f.name.slice(4)} is ready.`); else if (v) out.push(`The answer of ${f.name} is ${lit(v, A)}.`); else if (f) out.push(F.length < 2 ? 'The program is finished.' : `${f.name} is finished.`); }
  const u = [...new Set((st.kind === 'cond' || !out.length ? [...(out.length ? [] : reads), ...out] : out).map(t => t.replace(/-2147483648|-9223372036854775808/g, 'the smallest number').replace(/\b2147483647\b|\b9223372036854775807\b/g, 'the biggest number')))]; return u.length ? u.slice(-4) : ['This line is done.'];
}
const hex = n => '0x' + n.toString(16).toUpperCase();
root.PLAIN = { say, lit, desc, KIND, all, TECH };
})(typeof globalThis !== 'undefined' ? globalThis : window);
