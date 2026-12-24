/* writes topics.js: the list of problems by topic, for the progress page and the backend. Run it after you change the lessons: npm run topics */
import { readFileSync, writeFileSync } from 'node:fs';
const src = ['lessons.js', 'roadmap.js', 'ways.js'].map(f => readFileSync(new URL('../' + f, import.meta.url), 'utf8')).join('\n;');
const { LESSONS, ROAD } = new Function('module', src + ';return { LESSONS, ROAD }')(undefined);
const out = ROAD.map(r => ({ name: r.name.replace(/^\d+ (?!-)/, ''), list: r.ids.map(id => { const l = LESSONS.find(x => x.id === id); return [id, l.title, l.lc || '']; }) }));
(0, eval)(readFileSync(new URL('../system.js', import.meta.url), 'utf8')); const labs = Object.entries(globalThis.SYSTEM.PAGES).map(([k, p]) => ({ name: p.h, list: p.T.map(t => [k + '/' + t.id, t.title, '']) }));
writeFileSync(new URL('../topics.js', import.meta.url), '/* made by tools/topics.mjs, do not edit */\nexport const TOPICS = ' + JSON.stringify(out) + ';\nexport const LABS = ' + JSON.stringify(labs) + ';\n'); console.log(out.map(t => t.name + ' ' + t.list.length).join(', '));
