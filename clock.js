/* A stopwatch for your own practice. It belongs to the problem where you start it, and it keeps running when you open another page or reload. Saved times live in store.times, one entry for each: 'problem@start' -> [seconds, day] */
(function (root) {
const KEY = 'dsa-clock', $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), day = (d = new Date()) => d.toLocaleDateString('en-CA');
const face = s => { s = Math.max(0, Math.floor(s)); const h = s / 3600 | 0, m = (s % 3600) / 60 | 0, p = n => String(n).padStart(2, '0'); return (h ? h + ':' : '') + p(m) + ':' + p(s % 60); };
const words = s => { s = Math.round(s); if (s < 60) return s + ' sec'; const m = Math.round(s / 60), h = m / 60 | 0; return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : m + ' min'; };
const okEntry = e => Array.isArray(e) && Number.isFinite(e[0]) && e[0] > 0 && /^\d{4}-\d\d-\d\d$/.test(e[1]);
/* all saved times of one problem, or of everything. Oldest first */
const list = (times, id) => Object.entries(times || {}).filter(([k, e]) => okEntry(e) && (!id || k.slice(0, k.lastIndexOf('@')) === id)).map(([k, e]) => ({ k, id: k.slice(0, k.lastIndexOf('@')), n: parseInt(k.slice(k.lastIndexOf('@') + 1), 36) || 0, s: e[0], day: e[1] })).sort((a, b) => a.n - b.n);
const total = (L, from) => L.reduce((a, e) => a + (!from || e.day >= from ? e.s : 0), 0), back = n => { const d = new Date(); d.setDate(d.getDate() - n); return day(d); };
let X, T = { id: '', base: 0, at: 0, hit: 0 }, opened = false, note = '', undo = null, tick = null, beepAt = null; const TITLE = root.document ? document.title : '';
const load = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); T = c && typeof c.id === 'string' ? { id: c.id, base: +c.base || 0, at: +c.at || 0, hit: c.hit ? 1 : 0 } : { id: '', base: 0, at: 0, hit: 0 }; } catch (e) { } };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(T)); } catch (e) { } }, secs = () => (T.base + (T.at ? Math.max(0, Date.now() - T.at) : 0)) / 1000, goal = () => (+X.store.goal || 0) * 60;
/* a browser slows down the timers of a tab that you don't look at. A worker is not slowed down, so the sound comes on time while you are on LeetCode */
function run(on) {
  if (!on) { if (tick) tick(); tick = null; return; } if (tick) return;
  try { const u = URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),500)'])), w = new Worker(u); w.onmessage = paint; w.onerror = () => { const t = setInterval(paint, 500); tick = () => clearInterval(t); }; tick = () => { w.terminate(); URL.revokeObjectURL(u); }; } catch (e) { const t = setInterval(paint, 500); tick = () => clearInterval(t); }
}
const sound = () => { try { beepAt = beepAt || new (root.AudioContext || root.webkitAudioContext)(); beepAt.resume(); } catch (e) { } };
function beep() { if (X.store.mute || !beepAt) return; try { [0, .28].forEach((d, i) => { const o = beepAt.createOscillator(), g = beepAt.createGain(), t = beepAt.currentTime + d; o.frequency.value = i ? 880 : 660; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(g).connect(beepAt.destination); o.start(t); o.stop(t + .27); }); } catch (e) { } }
const say = t => { note = t; $('swsay').textContent = ''; setTimeout(() => { $('swsay').textContent = t; }, 60); };
function add(id, s) { const t = X.store.times; let n = Date.now(); while (t[`${id}@${n.toString(36)}`]) n++; t[`${id}@${n.toString(36)}`] = [Math.max(1, Math.round(s)), day()]; const all = list(t); if (all.length > 1000) delete t[all[0].k]; X.save(); }
/* what the page shows now. On the home page there is no problem, so the stopwatch stays with the one it has */
const here = () => X.where() || T.id || 'study';
function start() { const id = here(); undo = null; note = ''; if (T.id !== id && secs() >= 1) { add(T.id, secs()); say(`${face(secs())} saved for ${X.name(T.id)}.`); T = { id, base: 0, at: 0, hit: 0 }; } else if (T.id !== id) T = { id, base: 0, at: 0, hit: 0 }; T.at = Date.now(); if (goal() && secs() >= goal()) T.hit = 1; sound(); keep(); show(); }
function pause() { T.base = secs() * 1000; T.at = 0; keep(); show(); }
function put(quiet) { const s = secs(); if (s < 1) return; add(T.id, s); say(`${face(s)} saved for ${X.name(T.id)}.`); T = { id: '', base: 0, at: 0, hit: 0 }; undo = null; keep(); show(); if (quiet) flash(); }
let flashT = 0; function flash() { const p = $('swf'); p.textContent = 'Time saved'; clearTimeout(flashT); flashT = setTimeout(() => { flashT = 0; paint(); }, 2200); }
function paint() {
  const s = secs(), g = goal(), over = g && s >= g; if (T.at && g && !T.hit && over) { T.hit = 1; keep(); beep(); say(`You reached your target of ${words(g)}.`); if (opened) panel(); }
  const f = face(s); if (!flashT && $('swf').textContent !== f) $('swf').textContent = f; $('sw').classList.toggle('on', !!T.at); $('sw').classList.toggle('over', !!over); $('sw').style.setProperty('--done', g ? Math.min(100, s / g * 100) + '%' : '0%');
  const t = T.at ? `${f} · ${TITLE}` : TITLE; if (document.title !== t) document.title = t;
  if (opened && $('swt')) { $('swt').textContent = f; const L = $('swl'), x = !g ? '' : over ? `${words(s - g)} over your target of ${words(g)}` : `${face(Math.ceil(g - s))} left of ${words(g)}`; if (L.textContent !== x) L.textContent = x; $('sws').disabled = $('swr').disabled = s < 1; }
}
function show() { setIcon($('swp'), T.at ? 'pause' : 'play'); const t = T.at ? 'Pause the stopwatch' : secs() >= 1 && T.id === here() ? 'Continue the stopwatch' : 'Start the stopwatch'; $('swp').title = t; $('swp').setAttribute('aria-label', t); run(!!T.at); paint(); if (opened) panel(); }
function panel() {
  const id = here(), other = T.id && T.id !== id && secs() >= 1, now = other || T.id ? T.id : id, all = list(X.store.times), L = all.filter(e => e.id === id), best = L.length > 1 ? Math.min(...L.map(e => e.s)) : 0, was = document.activeElement?.id, tx = { swg: $('swg')?.value, swm: $('swm')?.value }, y = $('swbox').scrollTop;
  $('swbox').innerHTML = `<div class="swh"><h3>${esc(X.name(now))}</h3><button id="swx" aria-label="Close" title="Close">${icon('close', 18)}</button></div>
  <p id="swt" role="timer" aria-live="off"></p><div class="swbar" aria-hidden="true"><i></i></div><p id="swl"></p>
  <div class="swr"><button id="swgo" class="go">${T.at ? 'Pause' : secs() >= 1 && !other ? 'Continue' : 'Start'}</button><button id="sws">Save time</button><button id="swr">Reset</button></div>
  ${note ? `<p class="swn">${esc(note)}${undo ? ' <button id="swu">Undo</button>' : ''}</p>` : ''}
  ${other ? `<p class="swn">${T.at ? 'This is still running for' : 'This is the time for'} ${esc(X.name(T.id))}. <button id="swn">Save it and start ${esc(X.name(id))}</button></p>` : ''}
  ${T.at && secs() > 10800 ? '<p class="swn">This has been running for more than 3 hours. If you forgot it, press Reset and add the right time below.</p>' : ''}
  <form id="swgf"><label for="swg">My target</label><input id="swg" type="number" inputmode="numeric" min="0" max="600" step="1" value="${+X.store.goal || ''}" placeholder="none"><span>minutes</span></form>
  <label class="swc"><input type="checkbox" id="swq"${X.store.mute ? '' : ' checked'}>Play a sound at my target</label>
  <h4>Saved for ${esc(X.name(id))}</h4>${L.length ? '' : '<p class="swsub">Nothing yet</p>'}
  ${L.length ? `<ul>${L.slice(-20).reverse().map(e => `<li><b>${face(e.s)}</b><span>${new Date(e.day + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}${e.s === best ? ', fastest' : ''}</span><button data-swd="${esc(e.k)}" aria-label="Delete ${face(e.s)}" title="Delete">${icon('close', 15)}</button></li>`).join('')}</ul>` : ''}
  <form id="swmf"><label for="swm">Add a time</label><input id="swm" type="number" inputmode="decimal" min="0.1" max="600" step="any" required><span>minutes</span><button>Add</button></form>
  <p class="swsum">Today ${words(total(all, day()))}, last 7 days ${words(total(all, back(6)))}. <a href="progress.html#times">See all my times</a></p>`;
  if (tx.swm) $('swm').value = tx.swm; if (was === 'swg' && tx.swg != null) $('swg').value = tx.swg; $('swbox').scrollTop = y; if (was && was.startsWith('sw') && $(was)) $(was).focus({ preventScroll: true }); paint();
}
function toggle(on, focus) { opened = on; $('swbox').hidden = !on; $('swf').setAttribute('aria-expanded', on); if (on) { note = ''; undo = null; panel(); $('swgo').focus({ preventScroll: true }); } else { note = ''; undo = null; if (focus) $('swf').focus({ preventScroll: true }); } }
function target() { const v = Math.min(600, Math.max(0, Math.round(+$('swg').value || 0))); if (v === (+X.store.goal || 0)) return; if (v) X.store.goal = v; else delete X.store.goal; T.hit = v && secs() >= v * 60 ? 1 : 0; keep(); X.save(); paint(); }
/* the problem header and the other pages both have a place for it */
function place() { const home = document.body.classList.contains('home'), to = home ? document.querySelector('.top2') : document.querySelector('.head'); if ($('sw').parentElement !== to) { if (home) to.append($('sw')); else $('title').after($('sw')); } }
function init(x) {
  X = x; X.store.times = X.store.times || {}; load(); const el = document.createElement('div'); el.id = 'sw'; el.innerHTML = `<div class="swpill" role="group" aria-label="Stopwatch"><button id="swp"></button><button id="swf" aria-expanded="false" aria-controls="swbox" title="Stopwatch, target and saved times"></button></div><div id="swbox" role="dialog" aria-label="Stopwatch" hidden></div><span id="swsay" class="sr" role="status"></span>`; document.querySelector('.top2').append(el); place();
  $('swp').onclick = () => T.at ? pause() : start(); $('swf').onclick = () => toggle(!opened);
  $('swbox').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset.swd; if (b.id === 'swx') toggle(false, 1); else if (b.id === 'swgo') T.at ? pause() : start(); else if (b.id === 'sws') put(); else if (b.id === 'swr') { T = { id: '', base: 0, at: 0, hit: 0 }; note = ''; keep(); show(); } else if (b.id === 'swn') start(); else if (d) { undo = [d, X.store.times[d]]; delete X.store.times[d]; X.save(); say('Time deleted.'); panel(); $('swu').focus({ preventScroll: true }); } else if (b.id === 'swu' && undo) { X.store.times[undo[0]] = undo[1]; undo = null; X.save(); say('Time is back.'); panel(); $('swm').focus({ preventScroll: true }); } };
  $('swbox').onchange = e => { if (e.target.id === 'swg') { target(); } if (e.target.id === 'swq') { X.store.mute = e.target.checked ? 0 : 1; X.save(); } };
  $('swbox').onsubmit = e => { e.preventDefault(); if (e.target.id === 'swgf') { target(); return; } const v = +$('swm').value; if (!(v > 0 && v <= 600)) return; const id = here(); add(id, v * 60); undo = null; say(`${face(v * 60)} added for ${X.name(id)}.`); $('swm').value = ''; panel(); };
  addEventListener('pointerdown', e => { if (opened && !e.target.closest('#sw')) toggle(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && opened) toggle(false, 1); });
  addEventListener('storage', e => { if (e.key === KEY) { load(); show(); } }); addEventListener('pageshow', e => { if (e.persisted) { load(); show(); } }); show();
}
/* called when the page moves to another problem */
const moved = () => { if (!X) return; place(); show(); };
root.CLOCK = { init, moved, solved: id => { if (T.id === id && secs() >= 1) put(1); }, redraw: () => { if (opened) panel(); }, list, face, words };
})(typeof globalThis !== 'undefined' ? globalThis : window);
