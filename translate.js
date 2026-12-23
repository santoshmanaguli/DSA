/* Turns the Java that this page runs into JavaScript, TypeScript or C#.
   DSA.translate(classes, lang) returns lines: { t: text, l: [Java lines it stands for] }, so the highlight follows in every language. */
(function (root) {
'use strict';
const D = root.DSA, T = (name, args = [], dims = 0) => ({ name, args, dims }), INT = T('int'), BOOL = T('boolean'), STR = T('String'), CHAR = T('char'), DBL = T('double'), NULLT = T('null');
const BOX = { Integer: 'int', Long: 'long', Double: 'double', Character: 'char', Boolean: 'boolean' };
const PREC = { '||': 2, '&&': 3, '|': 4, '^': 5, '&': 6, '==': 7, '!=': 7, '<': 8, '>': 8, '<=': 8, '>=': 8, '<<': 9, '>>': 9, '>>>': 9, '+': 10, '-': 10, '*': 11, '/': 11, '%': 11 }, UN = 12, POST = 14;
const LISTS = new Set(['List', 'ArrayList', 'LinkedList']), STACKS = new Set(['Deque', 'Stack', 'ArrayDeque']), MAPS = new Set(['Map', 'HashMap', 'TreeMap', 'LinkedHashMap']), SETS = new Set(['Set', 'HashSet', 'LinkedHashSet', 'TreeSet']), SBS = new Set(['StringBuilder', 'StringBuffer']);
const CSWORDS = new Set('base in out ref params object string is as lock event decimal delegate operator checked fixed internal'.split(' ')), JSWORDS = new Set('in delete function var let typeof with yield export of'.split(' '));
const cap = s => s[0].toUpperCase() + s.slice(1);
const HEAP = {
js: `// JavaScript has no built-in heap, so this is a small one.
class Heap {
    constructor(compare) {
        this.compare = compare;
        this.items = [];
    }
    size() { return this.items.length; }
    peek() { return this.items[0]; }
    push(x) {
        const a = this.items;
        let i = a.push(x) - 1;
        while (i > 0) {
            const parent = (i - 1) >> 1;
            if (this.compare(a[i], a[parent]) >= 0) break;
            [a[i], a[parent]] = [a[parent], a[i]];
            i = parent;
        }
    }
    pop() {
        const a = this.items, top = a[0], last = a.pop();
        if (a.length === 0) return top;
        a[0] = last;
        let i = 0;
        while (true) {
            let small = i;
            for (const child of [2 * i + 1, 2 * i + 2]) {
                if (child < a.length && this.compare(a[child], a[small]) < 0) small = child;
            }
            if (small === i) return top;
            [a[i], a[small]] = [a[small], a[i]];
            i = small;
        }
    }
}` };
HEAP.ts = HEAP.js.replace('class Heap {', 'class Heap<T> {\n    private items: T[] = [];').replace('constructor(compare) {\n        this.compare = compare;\n        this.items = [];\n    }', 'constructor(private compare: (a: T, b: T) => number) {}').replace('size()', 'size(): number').replace('peek()', 'peek(): T').replace('push(x) {', 'push(x: T): void {').replace('pop() {', 'pop(): T {').replace('last = a.pop();', 'last = a.pop()!;');

class Gen {
  constructor(classes, lang) { this.c = classes; this.g = lang; this.cs = lang === 'cs'; this.ts = lang === 'ts'; this.out = []; this.ind = 0; this.env = []; this.heap = false; this.cls = null; this.seen = []; }
  no(m) { throw new D.Unsupported(m || 'This code uses something that cannot be translated yet'); }
  w(t, ...l) { this.out.push({ t: '    '.repeat(this.ind) + t, l: l.flat().filter(Boolean) }); }
  /* types */
  isC(t) { return !!t && !t.dims && !!this.c[t.name]; }
  prim(t) { return !t.dims && ['int', 'long', 'double', 'char', 'boolean'].includes(BOX[t.name] || t.name); }
  n(t) { return t.dims ? '' : BOX[t.name] || t.name; }
  isInt(t) { return ['int', 'long', 'char', 'short', 'byte'].includes(this.n(t)); }
  el(t) { return t.dims ? { ...t, dims: t.dims - 1 } : t.args[0] || T('Object'); }
  tp(t, nul = true) {
    if (this.cs) { let s = { boolean: 'bool', String: 'string', Integer: 'int', Long: 'long', Double: 'double', Character: 'char', Boolean: 'bool', Object: 'object' }[t.name] || (LISTS.has(t.name) ? 'List' : t.name === 'TreeMap' ? 'SortedDictionary' : t.name === 'TreeSet' ? 'SortedSet' : MAPS.has(t.name) ? 'Dictionary' : SETS.has(t.name) ? 'HashSet' : STACKS.has(t.name) ? 'Stack' : t.name); if (t.name === 'PriorityQueue') s = `PriorityQueue<${this.tp(t.args[0])}, ${this.tp(t.args[0])}>`; else if (t.args.length) s += `<${t.args.map(a => this.tp(a)).join(', ')}>`; return s + '[]'.repeat(t.dims); }
    if (t.dims) { const e = this.tp(this.el(t), this.isC(this.el(t))); return (/[| ]/.test(e) && !/[>\]]$/.test(e) ? `(${e})` : e) + '[]'; }
    const n = this.n(t); if (['int', 'long', 'double', 'float'].includes(n)) return 'number'; if (n === 'String' || n === 'char') return 'string'; if (n === 'boolean' || n === 'void') return n; if (SBS.has(n)) return 'string[]';
    if (LISTS.has(n) || STACKS.has(n) || n === 'Queue') return this.tp(t.args[0], false) + '[]'; if (MAPS.has(n)) return `Map<${this.tp(t.args[0], false)}, ${this.tp(t.args[1], false)}>`; if (SETS.has(n)) return `Set<${this.tp(t.args[0], false)}>`; if (n === 'PriorityQueue') return `Heap<${this.tp(t.args[0], false)}>`;
    return this.isC(t) && nul ? n + ' | null' : n;
  }
  look(n) { for (let i = this.env.length - 1; i >= 0; i--) if (this.env[i][n]) return this.env[i][n]; return null; }
  fld(n) { return this.cls && this.cls.fields.find(f => f.name === n && !f.isStatic); }
  stat(n) { for (const c of Object.values(this.c)) { const f = c.fields.find(f => f.name === n && f.isStatic); if (f) return f; } return null; }
  meth(n, k) { const f = c => c.methods.find(m => m.name === n && m.params.length === k); if (this.cls && f(this.cls)) return [f(this.cls), this.cls]; for (const c of Object.values(this.c)) if (f(c)) return [f(c), c]; return null; }
  ty(e) {
    switch (e.k) {
      case 'lit': return { int: INT, long: T('long'), double: DBL, boolean: BOOL, char: CHAR, str: STR, null: NULLT }[e.v.k]; case 'this': return T(this.cls.name);
      case 'name': { const t = this.look(e.name) || this.fld(e.name)?.type || this.stat(e.name)?.type; return t || this.no(`Cannot find ${e.name}`); }
      case 'field': { if (e.o.k === 'name' && /^(Integer|Long|Double)$/.test(e.o.name)) return T(BOX[e.o.name]); const o = this.ty(e.o); if (o.dims) return INT; return this.c[o.name]?.fields.find(f => f.name === e.name)?.type || this.no(); }
      case 'index': return this.el(this.ty(e.o)); case 'arrlit': case 'newarr': case 'new': case 'cast': return e.type;
      case 'cond': { const a = this.ty(e.a); return a === NULLT ? this.ty(e.b) : a; } case 'assign': return this.ty(e.l); case 'pre': case 'post': return this.ty(e.e);
      case 'un': return e.op === '!' ? BOOL : this.ty(e.e).name === 'char' ? INT : this.ty(e.e);
      case 'bin': { if (PREC[e.op] <= 3 || PREC[e.op] === 7 || PREC[e.op] === 8) return BOOL; const a = this.ty(e.l), b = this.ty(e.r), x = this.n(a), y = this.n(b); if (e.op === '+' && (x === 'String' || y === 'String')) return STR; if (x === 'boolean') return BOOL; return x === 'double' || y === 'double' ? DBL : x === 'long' || y === 'long' ? T('long') : INT; }
      case 'call': return this.tyCall(e);
    } return this.no();
  }
  tyCall(e) {
    const n = e.name; if (!e.o) { const m = this.meth(n, e.args.length); return m ? m[0].type : this.no(`Cannot find ${n}`); }
    if (e.o.k === 'name' && !this.look(e.o.name) && !this.fld(e.o.name) && !this.stat(e.o.name)) {
      const c = e.o.name; if (this.c[c]) return this.c[c].methods.find(m => m.name === n).type; if (c === 'Math') { if (['sqrt', 'pow', 'floor', 'ceil', 'log'].includes(n)) return DBL; const a = e.args.map(x => this.ty(x)); return a.find(t => t.name === 'double') || a.find(t => t.name === 'long') || INT; }
      if (c === 'Integer') return n === 'toString' ? STR : INT; if (c === 'Character') return /^is/.test(n) ? BOOL : CHAR; if (c === 'Arrays' || c === 'List') return n === 'asList' || n === 'of' ? T('List', [this.box(this.ty(e.args[0]))]) : n === 'equals' ? BOOL : /^copy/.test(n) ? this.ty(e.args[0]) : STR; if (c === 'String') return STR; return this.no();
    }
    const o = this.ty(e.o), t = o.name, A = o.args; if (this.c[t] && !o.dims) return this.c[t].methods.find(m => m.name === n)?.type || this.no();
    if (n === 'toString') return STR; if (t === 'String' || SBS.has(t)) return { charAt: CHAR, length: INT, indexOf: INT, lastIndexOf: INT, contains: BOOL, equals: BOOL, isEmpty: BOOL, startsWith: BOOL, endsWith: BOOL, toCharArray: T('char', [], 1), split: T('String', [], 1) }[n] || (SBS.has(t) && n !== 'toString' ? o : STR);
    if (['size', 'indexOf'].includes(n)) return INT; if (['contains', 'containsKey', 'isEmpty'].includes(n)) return BOOL; if (n === 'keySet') return T('Set', [A[0]]); if (n === 'values') return T('List', [A[1]]); if (n === 'toArray') return this.ty(e.args[0]);
    if (MAPS.has(t)) return A[1]; if (['add', 'offer'].includes(n)) return BOOL; return A[0] || this.no();
  }
  box(t) { return t; }
  /* names */
  nm(n) { return this.cs ? (CSWORDS.has(n) ? '@' + n : n) : JSWORDS.has(n) ? n + '_' : n; }
  fn(n) { return this.cs ? cap(n) : n; }
  /* expressions: returns text; p is the binding strength needed by the parent */
  x(e, p = 0, want) { const [s, q] = this.e(e, want); return q < p ? `(${s})` : s; }
  num(e, p = 0) { /* a char used as a number */
    if (!this.cs && this.n(this.ty(e)) === 'char') { if (e.k === 'lit') return String(e.v.v); if (e.k === 'call' && e.name === 'charAt') return `${this.x(e.o, POST)}.charCodeAt(${this.x(e.args[0])})`; return `${this.x(e, POST)}.charCodeAt(0)`; }
    return this.x(e, p);
  }
  e(e, want) { const v = this.e_(e, want); this.seen.push([e, v[0]]); return v; }
  e_(e, want) {
    const cs = this.cs;
    switch (e.k) {
      case 'lit': { const v = e.v; if (v.k === 'str') return [JSON.stringify(v.v), 20]; if (v.k === 'char') { const s = String.fromCharCode(v.v); return [cs ? `'${s === "'" ? "\\'" : s === '\\' ? '\\\\' : s === '\n' ? '\\n' : s}'` : JSON.stringify(s), 20]; } if (v.k === 'null') return ['null', 20]; if (v.k === 'double') return [cs && Number.isInteger(v.v) ? v.v + '.0' : String(v.v), 20]; return [String(v.v), Number(v.v) < 0 ? UN : 20]; }
      case 'this': return ['this', 20];
      case 'name': { if (!this.look(e.name)) { const f = this.fld(e.name); if (f) return [(cs ? '' : 'this.') + this.nm(e.name), 20]; if (!this.stat(e.name)) this.no(`Cannot find ${e.name}`); } return [this.nm(e.name), 20]; }
      case 'field': {
        if (e.o.k === 'name' && /^(Integer|Long)$/.test(e.o.name)) { const lo = e.name === 'MIN_VALUE'; return cs ? [`${BOX[e.o.name]}.${lo ? 'MinValue' : 'MaxValue'}`, 20] : [lo ? '-Infinity' : 'Infinity', lo ? UN : 20]; }
        const o = this.ty(e.o); if (o.dims) return [this.x(e.o, POST) + (cs ? '.Length' : '.length'), 20]; return [this.dx(e.o) + '.' + this.nm(e.name), 20];
      }
      case 'index': return [`${this.dx(e.o)}[${this.num(e.i)}]`, 20];
      case 'arrlit': { const el = this.el(e.type); return ['[' + e.items.map(i => i.k === 'arrlit' ? this.x(i) : this.x(i, 0, el)).join(', ') + ']', 20]; }
      case 'newarr': return this.newarr(e.type, e.sizes);
      case 'new': return this.new_(e, want);
      case 'cond': return [`${this.x(e.c, 2)} ? ${this.x(e.a, 1, want)} : ${this.x(e.b, 1, want)}`, 1];
      case 'cast': { const f = this.ty(e.e), t = this.n(e.type); if (cs) return [`(${this.tp(e.type)}) ${this.x(e.e, UN)}`, UN]; if (t === 'char') return [`String.fromCharCode(${this.num(e.e)})`, 20]; if (t === 'int' && this.n(f) === 'double') return [`Math.trunc(${this.x(e.e)})`, 20]; return this.n(f) === 'char' ? [this.num(e.e), 20] : this.e(e.e); }
      case 'un': if (e.op === '!' && e.e.k === 'call' && e.e.name === 'isEmpty') { const [q] = this.e(e.e); return [q.replace(/ ===? 0$/, ' > 0').replace(/ ===? ""$/, cs ? ' != ""' : ' !== ""'), 8]; } return [e.op + this.x(e.e, UN), UN];
      case 'pre': return [e.op + this.x(e.e, UN), UN]; case 'post': return [this.x(e.e, POST) + e.op, POST];
      case 'assign': {
        const t = this.ty(e.l); if (e.op === '=' || cs) return [`${this.x(e.l)} ${e.op} ${e.op === '=' ? this.val(e.r, t) : this.x(e.r)}`, 0.5];
        if (e.op === '/=' && this.isInt(t)) return [`${this.x(e.l)} = Math.trunc(${this.x(e.l)} / ${this.num(e.r, 12)})`, 0.5]; return [`${this.x(e.l)} ${e.op} ${this.n(t) === 'String' ? this.x(e.r) : this.num(e.r)}`, 0.5];
      }
      case 'bin': return this.bin(e);
      case 'lambda': { const body = e.body.k === 'block' ? this.no('Lambdas with a block cannot be translated yet') : 0; this.env.push(Object.fromEntries(e.ps.map((q, i) => [q, (want && want.ps && want.ps[i]) || INT]))); const s = `(${e.ps.join(', ')}) => ${this.x(e.body, 0.5)}`; this.env.pop(); return [s, 0.4]; }
      case 'call': return this.call(e, want);
    } return this.no();
  }
  /* an object that is about to be looked into */
  dx(e) { if (e.k === 'call' && e.name === 'get' && MAPS.has(this.ty(e.o).name)) { const o = this.x(e.o, POST), k = this.x(e.args[0]); return this.cs ? `${o}[${k}]` : `${o}.get(${k})${this.ts ? '!' : ''}`; } return this.x(e, POST); }
  /* a value going into a place of type t */
  val(e, t) { if (!this.cs && t && this.isInt(t) && this.n(t) !== 'char' && this.n(this.ty(e)) === 'char') return this.num(e); return this.x(e, 0, t); }
  bin(e) {
    const cs = this.cs, p = PREC[e.op], a = this.ty(e.l), b = this.ty(e.r);
    if (p === 7) return [`${this.x(e.l, p)} ${cs ? e.op : e.op + '='} ${this.x(e.r, p + 1)}`, p];
    if (this.ty(e).name === 'String' && e.op === '+') return [`${this.x(e.l, p)} + ${this.x(e.r, p + 1)}`, p];
    if (!cs && p >= 4 && p !== 8) { const l = this.num(e.l, p), r = this.num(e.r, p + 1); if (e.op === '/' && this.isInt(a) && this.isInt(b)) return [`Math.trunc(${l} / ${r})`, 20]; const mixed = (p >= 4 && p <= 6); return [mixed ? `${this.num(e.l, 9)} ${e.op} ${this.num(e.r, 9)}` : `${l} ${e.op} ${r}`, p]; }
    return [`${this.x(e.l, p)} ${e.op} ${this.x(e.r, p + 1)}`, p];
  }
  zero(t) { if (t.dims || !this.prim(t)) return 'null'; const n = this.n(t); return n === 'boolean' ? 'false' : n === 'char' ? '"\\0"' : '0'; }
  newarr(t, sizes) {
    const el = this.el(t), n = this.x(sizes[0]); if (this.cs) { if (sizes.length > 1) return [`Enumerable.Range(0, ${n}).Select(_ => ${this.newarr(el, sizes.slice(1))[0]}).ToArray()`, 20]; let b = t; let d = 0; while (b.dims) { b = this.el(b); d++; } return [`new ${this.tp(b)}[${n}]${'[]'.repeat(d - 1)}`, 20]; }
    const g = this.ts ? `<${this.tp(el, this.isC(el))}>` : ''; if (sizes.length > 1) return [`Array.from({ length: ${n} }, () => ${this.newarr(el, sizes.slice(1))[0]})`, 20]; return [el.dims ? `new Array${g}(${n})` : `new Array${g}(${n}).fill(${this.zero(el)})`, 20];
  }
  new_(e, want) {
    const n = e.type.name, cs = this.cs; if (this.c[n]) { const k = this.c[n].ctors.find(c => c.params.length === e.args.length); return [`new ${n}(${e.args.map((a, i) => this.val(a, k?.params[i].type)).join(', ')})`, 20]; }
    const a0 = e.args[0], ta = a0 && a0.k !== 'lambda' && !(a0.k === 'call' && a0.name === 'reverseOrder') ? this.ty(a0) : null;
    let t = e.type; if (!t.args.length && want && want.args?.length) t = { ...e.type, name: want.name === 'Queue' ? 'Queue' : n, args: want.args }; if (!t.args.length && ta && !ta.dims && ta.args.length && !MAPS.has(n)) t = { ...e.type, args: [ta.args[0]] };
    if (n === 'String') return [cs ? `new string(${this.x(a0)})` : `${this.x(a0, POST)}.join("")`, 20];
    if (SBS.has(n)) return cs ? ['new StringBuilder()', 20] : ['[]', 20];
    if (n === 'PriorityQueue') {
      this.heap = true; const E = t.args[0], rev = a0 && a0.k === 'call', f = a0 ? rev ? (cs ? '(a, b) => b.CompareTo(a)' : '(a, b) => b - a') : this.x(a0, 0, { ps: [E, E] }) : null;
      if (cs) return [`new ${this.tp(T('PriorityQueue', [E]))}(${f ? `Comparer<${this.tp(E)}>.Create(${f})` : ''})`, 20]; return [`new Heap${this.ts ? `<${this.tp(E, false)}>` : ''}(${f || '(a, b) => a - b'})`, 20];
    }
    if (cs) return [t.args.length ? `new ${this.tp(t)}(${ta && ta.name !== 'int' ? this.x(a0) : ''})` : 'new()', 20];
    const g = this.ts && t.args.length ? this.tp(t).replace(/^\w+/, '') : ''; if (MAPS.has(n)) return [`new Map${g}(${a0 ? this.x(a0) : ''})`, 20]; if (SETS.has(n)) return [`new Set${g}(${a0 ? this.x(a0) : ''})`, 20]; return [a0 ? `[...${this.x(a0, POST)}]` : '[]', 20];
  }
  arrText(e) { const s = this.x(e, POST); return this.cs ? `"[" + string.Join(", ", ${s}) + "]"` : `"[" + ${s}.join(", ") + "]"`; }
  print(e) {
    const a = e.args[0], ln = e.name === 'println'; if (!a) return this.cs ? 'Console.WriteLine()' : 'console.log()';
    const inner = a.k === 'call' && a.o?.k === 'name' && a.o.name === 'Arrays' && /oString$/.test(a.name) ? a.args[0] : a, t = this.ty(inner); let s = this.x(inner);
    if (this.cs) { const depth = t.dims || (LISTS.has(t.name) ? (LISTS.has(t.args[0].name) || t.args[0].dims ? 2 : 1) : 0); if (depth === 1) s = `string.Join(", ", ${s})`; if (depth === 2) s = `string.Join(" ", ${this.x(inner, POST)}.Select(r => "[" + string.Join(", ", r) + "]"))`; return `Console.${ln ? 'WriteLine' : 'Write'}(${s})`; }
    return ln ? `console.log(${s})` : `process.stdout.write(${s})`;
  }
  call(e, want) {
    const cs = this.cs, n = e.name, a = e.args, X = (i, t) => this.x(a[i], 0, t);
    if (!e.o) { const m = this.meth(n, a.length); if (!m) this.no(`Cannot find ${n}`); const inst = m[1] === this.cls && !m[0].isStatic && this.cls.name !== 'Main'; return [`${inst && !cs ? 'this.' : ''}${this.fn(n)}(${a.map((q, i) => this.val(q, m[0].params[i].type)).join(', ')})`, 20]; }
    if (e.o.k === 'field' && e.o.src === 'System.out') return [this.print(e), 20];
    if (e.o.k === 'name' && !this.look(e.o.name) && !this.fld(e.o.name) && !this.stat(e.o.name)) return this.lib(e, want);
    const o = this.ty(e.o), t = o.name, A = o.args; if (this.c[t] && !o.dims) { const m = this.c[t].methods.find(m => m.name === n) || this.no(); return [`${this.dx(e.o)}.${this.fn(n)}(${a.map((q, i) => this.val(q, m.params[i].type)).join(', ')})`, 20]; }
    if (SBS.has(t) && n === 'toString' && e.o.k === 'call' && e.o.name === 'reverse') return [cs ? `new string(${this.x(e.o.o, POST)}.ToString().Reverse().ToArray())` : `${this.x(e.o.o, POST)}.reverse().join("")`, 20];
    const S = this.dx(e.o), c = (s, p = 20) => [s, p], len = cs ? '.Count' : '.length';
    if (t === 'String' && !o.dims) switch (n) {
      case 'length': return c(S + (cs ? '.Length' : '.length')); case 'charAt': return c(`${S}[${X(0)}]`); case 'equals': return c(`${this.x(e.o, 7)} ${cs ? '==' : '==='} ${this.x(a[0], 8)}`, 7);
      case 'substring': if (!cs) return c(`${S}.slice(${a.map((_, i) => X(i)).join(', ')})`); { const r = q => /^\w+$/.test(q) ? q : `(${q})`; return c(`${S}[${X(0) === '0' ? '' : r(X(0))}..${a[1] ? r(X(1)) : ''}]`); }
      case 'toCharArray': return c(cs ? S + '.ToCharArray()' : `[...${S}]`); case 'contains': return c(`${S}.${cs ? 'Contains' : 'includes'}(${X(0)})`); case 'isEmpty': return c(`${S} ${cs ? '==' : '==='} ""`, 7);
      case 'indexOf': case 'startsWith': case 'endsWith': return c(`${S}.${cs ? cap(n) : n}(${a.map((_, i) => X(i)).join(', ')})`); case 'toLowerCase': return c(S + (cs ? '.ToLower()' : '.toLowerCase()')); case 'toUpperCase': return c(S + (cs ? '.ToUpper()' : '.toUpperCase()')); case 'trim': return c(S + (cs ? '.Trim()' : '.trim()'));
      case 'replace': return c(`${S}.${cs ? 'Replace' : 'replaceAll'}(${X(0)}, ${X(1)})`); case 'repeat': return cs ? c(`string.Concat(Enumerable.Repeat(${S}, ${X(0)}))`) : c(`${S}.repeat(${X(0)})`); case 'split': return c(`${S}.${cs ? 'Split' : 'split'}(${X(0)})`); case 'toString': return this.e(e.o);
    }
    if (SBS.has(t)) switch (n) {
      case 'append': return c(cs ? `${S}.Append(${X(0)})` : `${S}.push(${['String', 'char'].includes(this.n(this.ty(a[0]))) ? X(0) : `String(${X(0)})`})`); case 'length': return c(S + (cs ? '.Length' : '.length'));
      case 'toString': return c(cs ? S + '.ToString()' : S + '.join("")');
    }
    if (LISTS.has(t) || STACKS.has(t) || t === 'Queue' || t === 'PriorityQueue') {
      const pq = t === 'PriorityQueue', st = STACKS.has(t), bang = this.ts ? '!' : '', last = a[0] && a[0].src === `${e.o.src}.size() - 1`;
      switch (n) {
        case 'size': return c(pq && !cs ? S + '.size()' : S + len); case 'isEmpty': return c(pq && !cs ? `${S}.size() === 0` : `${S}${len} ${cs ? '==' : '==='} 0`, 7);
        case 'get': return c(`${S}[${X(0)}]`); case 'set': return c(`${S}[${X(0)}] = ${X(1, A[0])}`, 0.5); case 'contains': return c(`${S}.${cs ? 'Contains' : 'includes'}(${X(0)})`);
        case 'add': if (a.length === 2) return c(cs ? `${S}.Insert(${X(0)}, ${X(1)})` : `${S}.splice(${X(0)}, 0, ${X(1)})`); // falls through
        case 'offer': case 'push': { const v = this.val(a[0], A[0]); if (!cs) return c(`${S}.push(${v})`); return c(pq ? `${S}.Enqueue(${v}, ${v})` : st ? `${S}.Push(${v})` : t === 'Queue' ? `${S}.Enqueue(${v})` : `${S}.Add(${v})`); }
        case 'pop': case 'poll': { const front = !st && !pq; if (cs) return c(`${S}.${st ? 'Pop' : 'Dequeue'}()`); return c(`${S}.${front ? 'shift' : 'pop'}()${pq || this.stmt_ ? '' : bang}`); }
        case 'peek': return c(cs ? S + '.Peek()' : pq ? S + '.peek()' : st ? `${S}[${S}.length - 1]` : S + '[0]');
        case 'remove': if (!LISTS.has(t)) break; if (cs) { if (!this.stmt_) this.no(); return c(`${S}.RemoveAt(${X(0)})`); } return c(last ? `${S}.pop()${this.stmt_ ? '' : bang}` : X(0) === '0' ? `${S}.shift()${this.stmt_ ? '' : bang}` : `${S}.splice(${X(0)}, 1)`);
        case 'sort': return c(`${S}.${cs ? 'Sort' : 'sort'}(${this.x(a[0], 0, { ps: [A[0], A[0]] })})`); case 'toArray': return c(cs ? S + '.ToArray()' : S);
      }
    }
    if (MAPS.has(t)) switch (n) {
      case 'size': return c(S + (cs ? '.Count' : '.size')); case 'isEmpty': return c(S + (cs ? '.Count == 0' : '.size === 0'), 7); case 'containsKey': return c(`${S}.${cs ? 'ContainsKey' : 'has'}(${X(0)})`); case 'put': return cs ? c(`${S}[${X(0)}] = ${this.val(a[1], A[1])}`, 0.5) : c(`${S}.set(${X(0)}, ${this.val(a[1], A[1])})`);
      case 'get': { const k = X(0); if (cs) { if (this.isC(A[0]) && a[0].k === 'field') return c(`${k} == null ? null : ${S}[${k}]`, 1); return c(this.isC(A[1]) && !this.isC(A[0]) ? `${S}.GetValueOrDefault(${k})` : `${S}[${k}]`); } if (this.isC(A[1])) return this.isC(A[0]) && a[0].k === 'field' && this.ts ? c(`${S}.get(${k}!) ?? null`, 1.5) : c(`${S}.get(${k}) ?? null`, 1.5); return c(`${S}.get(${k})${this.ts ? '!' : ''}`); }
      case 'getOrDefault': return cs ? c(`${S}.GetValueOrDefault(${X(0)}, ${X(1, A[1])})`) : c(`${S}.get(${X(0)}) ?? ${X(1, A[1])}`, 1.5); case 'remove': return c(`${S}.${cs ? 'Remove' : 'delete'}(${X(0)})`); case 'keySet': return c(S + (cs ? '.Keys' : '.keys()')); case 'values': return c(S + (cs ? '.Values' : '.values()'));
    }
    if (SETS.has(t)) switch (n) { case 'size': return c(S + (cs ? '.Count' : '.size')); case 'isEmpty': return c(S + (cs ? '.Count == 0' : '.size === 0'), 7); case 'add': return c(`${S}.${cs ? 'Add' : 'add'}(${X(0)})`); case 'contains': return c(`${S}.${cs ? 'Contains' : 'has'}(${X(0)})`); case 'remove': return c(`${S}.${cs ? 'Remove' : 'delete'}(${X(0)})`); }
    return this.no(`.${n}() cannot be translated yet`);
  }
  lib(e, want) {
    const cs = this.cs, c = e.o.name, n = e.name, a = e.args, X = (i, t) => this.x(a[i], 0, t), all = () => a.map((_, i) => X(i)).join(', '), r = (s, p = 20) => [s, p];
    if (this.c[c]) return r(`${this.fn(n)}(${all()})`); if (c === 'Math') return r(cs ? `Math.${cap(n)}(${all()})` : `Math.${n}(${a.map(q => this.num(q)).join(', ')})`);
    if (c === 'Integer' && (n === 'parseInt' || n === 'valueOf')) return r(cs ? `int.Parse(${X(0)})` : `Number(${X(0)})`); if (c === 'String' && n === 'valueOf') return r(cs ? `${this.x(a[0], POST)}.ToString()` : `String(${X(0)})`);
    if (c === 'Character') { if (cs) return r(`char.${n === 'toLowerCase' ? 'ToLower' : n === 'toUpperCase' ? 'ToUpper' : cap(n)}(${X(0)})`); if (/^to(Low|Upp)erCase$/.test(n)) return r(`${this.x(a[0], POST)}.${n}()`); const re = { isLetterOrDigit: '/[a-z0-9]/i', isLetter: '/[a-z]/i', isDigit: '/[0-9]/' }[n]; if (re) return r(`${re}.test(${X(0)})`); }
    if ((c === 'Arrays' && n === 'asList') || (c === 'List' && n === 'of')) { const el = want?.args?.[0] || this.ty(a[0]); return r(cs ? `new List<${this.tp(el)}> { ${all()} }` : `[${all()}]`); }
    if (c === 'Arrays' || c === 'Collections') {
      if (n === 'sort') { const t = this.ty(a[0]), el = this.el(t), f = a[1] ? this.x(a[1], 0, { ps: [el, el] }) : null; if (cs) return r(t.dims ? `Array.Sort(${X(0)}${f ? ', ' + f : ''})` : `${X(0)}.Sort(${f || ''})`); return r(`${this.x(a[0], POST)}.sort(${f || (['int', 'long', 'double'].includes(this.n(el)) ? '(a, b) => a - b' : '')})`); }
      if (n === 'fill') return r(cs ? `Array.Fill(${all()})` : `${this.x(a[0], POST)}.fill(${X(1)})`); if (n === 'equals') return r(cs ? `${this.x(a[0], POST)}.SequenceEqual(${X(1)})` : `${this.x(a[0], POST)}.every((x, i) => x === ${this.x(a[1], POST)}[i])`);
      if (n === 'toString') return r(this.arrText(a[0]), 10); if (n === 'reverse') return r(`${X(0)}.${cs ? 'Reverse' : 'reverse'}()`);
    }
    return this.no(`${c}.${n} cannot be translated yet`);
  }
  /* statements */
  decl(s) {
    const add = d => { this.env[this.env.length - 1][d.name] = d.type; }, v0 = s.vars[0];
    if (this.cs) {
      if (s.vars.length === 1 && v0.init?.k === 'call' && v0.init.name === 'remove' && LISTS.has(this.ty(v0.init.o).name)) { const S = this.x(v0.init.o), i = this.x(v0.init.args[0]); add(v0); return [`${this.tp(v0.type)} ${this.nm(v0.name)} = ${S}[${i}]`, `${S}.RemoveAt(${i})`]; }
      return [`${this.tp(v0.type)} ` + s.vars.map(d => { const i = d.init ? ' = ' + (d.init.k === 'arrlit' ? this.x(d.init) : this.val(d.init, d.type)) : ''; add(d); return this.nm(d.name) + i; }).join(', ')];
    }
    const mut = s.vars.some(d => this.mut.has(d.name) || !d.init), parts = s.vars.map(d => {
      let i = d.init ? ' = ' + this.val(d.init, d.type) : '', ann = ''; const t = d.type;
      if (this.ts && (!d.init || i === ' = []' || (d.init.k === 'arrlit') || i === ' = null' || (this.isC(t) && this.mut.has(d.name)))) ann = ': ' + this.tp(t); add(d); return this.nm(d.name) + ann + i;
    });
    return [(mut ? 'let ' : 'const ') + parts.join(', ')];
  }
  simple(e) { this.stmt_ = e.k === 'call'; const top = e; const s = this.top(e); this.stmt_ = false; return s; }
  semi(s) { return s[0] === '{' ? s : s + ';'; }
  top(e) { /* only the outermost call is a statement; its parts are values */
    if (e.k === 'call' && e.o && e.name === 'append') { const L = []; let q = e; while (q.k === 'call' && q.name === 'append') { L.unshift(q.args[0]); q = q.o; } this.stmt_ = false; const S = this.x(q, POST); if (this.cs) return S + L.map(v => `.Append(${this.x(v)})`).join(''); return `${S}.push(${L.map(v => ['String', 'char'].includes(this.n(this.ty(v))) ? this.x(v) : `String(${this.x(v)})`).join(', ')})`; }
    if (this.cs && e.k === 'call' && ['offer', 'add'].includes(e.name) && ['call', 'arrlit', 'new'].includes(e.args[0]?.k) && e.o && this.ty(e.o).name === 'PriorityQueue') { this.stmt_ = false; const S = this.x(e.o, POST), E = this.ty(e.o).args[0]; return `{ ${this.tp(E)} item = ${this.x(e.args[0], 0, E)}; ${S}.Enqueue(item, item); }`; }
    if (e.k === 'call' && e.args.some(a => a.k === 'call')) { const flag = ['pop', 'poll', 'remove'].includes(e.name); this.stmt_ = flag; }
    return this.x(e);
  }
  body(s, head, line) { /* prints "head {" … "}" or a one-line body, the way the Java does */
    if (s.k !== 'block' && s.line === line) { const L = this.one(s); if (L) { this.w(`${head} ${L.join(' ')}`, line); return true; } }
    this.w(`${head} {`, line); this.block(s); return false;
  }
  one(s) { /* a statement that fits after its head on the same line */
    switch (s.k) { case 'expr': return [this.semi(this.simple(s.e))]; case 'return': return [this.ret(s)]; case 'break': return ['break;']; case 'continue': return ['continue;'];
      case 'if': if (!s.b && s.a.k !== 'block') { const c = this.x(s.c), L = this.one(s.a); return L && [`if (${c})`, ...L]; } return null; case 'throw': return [this.thr(s)]; } return null;
  }
  thr(s) { const m = s.e.args?.[0] ? this.x(s.e.args[0]) : '""'; return this.cs ? `throw new Exception(${m});` : `throw new Error(${m});`; }
  ret(s) { return s.e ? `return ${this.val(s.e, this.rt)};` : 'return;'; }
  block(s) { this.ind++; this.env.push({}); for (const x of s.k === 'block' ? s.body : [s]) this.st(x); this.env.pop(); this.ind--; }
  st(s) {
    switch (s.k) {
      case 'empty': return; case 'block': this.w('{'); this.block(s); return this.w('}');
      case 'decl': return this.decl(s).forEach(t => this.w(t + ';', s.line)); case 'expr': return this.w(this.semi(this.simple(s.e)), s.line); case 'return': return this.w(this.ret(s), s.line); case 'break': case 'continue': return this.w(s.k + ';', s.line); case 'throw': return this.w(this.thr(s), s.line);
      case 'if': return this.iff(s, '');
      case 'while': if (!this.body(s.body, `while (${this.x(s.c)})`, s.line)) this.w('}'); return;
      case 'do': this.w('do {', s.line); this.block(s.body); return this.w(`} while (${this.x(s.c)});`, s.cl);
      case 'for': { this.env.push({}); const i = s.init.map(x => x.k === 'decl' ? this.decl(x)[0] : this.x(x.e)).join(', '), c = s.c ? this.x(s.c) : '', u = s.up.map(x => this.x(x)).join(', '); if (!this.body(s.body, `for (${i}; ${c}; ${u})`, s.line)) this.w('}'); this.env.pop(); return; }
      case 'each': { const it = this.dx(s.it); this.env.push({ [s.name]: s.type }); const h = this.cs ? `foreach (${this.tp(s.type)} ${this.nm(s.name)} in ${it})` : `for (const ${this.nm(s.name)} of ${it})`; if (!this.body(s.body, h, s.line)) this.w('}'); this.env.pop(); return; }
    } this.no(`${s.k} cannot be translated yet`);
  }
  iff(s, pre) {
    const inline = this.body(s.a, `${pre}if (${this.x(s.c)})`, s.line); if (!s.b) { if (!inline) this.w('}'); return; }
    const p = inline ? '' : '} '; if (s.b.k === 'if') { if (s.b.a.k !== 'block' && s.b.a.line === s.b.line) { const L = this.one(s.b.a); this.w(`${p}else if (${this.x(s.b.c)}) ${L.join(' ')}`, s.b.line); if (s.b.b) this.els(s.b, true); return; } return this.iff(s.b, p + 'else '); }
    this.els(s, inline);
  }
  els(s, inline) { const p = inline ? '' : '} ', b = s.b; if (b.k === 'if') { return this.iff(b, p + 'else '); } const L = b.k !== 'block' && this.one(b); if (L) return this.w(`${p}else ${L.join(' ')}`, b.line); this.w(`${p}else {`, b.line); this.block(b); this.w('}'); }
  mutated(b) { const m = new Set(); (function f(x) { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(f); if ((x.k === 'assign' && x.l.k === 'name')) m.add(x.l.name); if ((x.k === 'pre' || x.k === 'post') && x.e.k === 'name') m.add(x.e.name); for (const k in x) if (k !== 'type' && k !== 'v') f(x[k]); })(b); return m; }
  params(m, def = 99) { return m.params.map((p, i) => this.cs ? `${this.tp(p.type)} ${this.nm(p.name)}` : this.nm(p.name) + (this.ts ? ': ' + this.tp(p.type) : '') + (i >= def ? ' = ' + this.zero(p.type) : '')).join(', '); }
  method(m, head, extra = []) {
    this.mut = this.mutated(m.body); this.rt = m.type; this.env = [Object.fromEntries(m.params.map(p => [p.name, p.type]))];
    if (m.body.line === m.body.end) { const L = m.body.body.map(s => this.one(s)); if (L.every(Boolean)) return this.w(L.length ? `${head} { ${L.flat().join(' ')} }` : `${head} {}`, m.line, m.body.end, ...extra); }
    this.w(head + ' {', m.line, ...extra); this.block(m.body); this.w('}', m.body.end);
  }
  klass(c) {
    this.cls = c; const cs = this.cs; this.w(`class ${c.name} {`, c.line); this.ind++; this.env = [{}]; this.mut = new Set();
    const k = [...c.ctors].sort((a, b) => b.params.length - a.params.length), set = new Set(); (k[0]?.body.body || []).forEach(s => { if (s.k === 'expr' && s.e.k === 'assign' && s.e.l.k === 'field' && s.e.l.o.k === 'this') set.add(s.e.l.name); });
    if (cs) { let i = 0; while (i < c.fields.length) { const f = c.fields[i], g = [f]; while (c.fields[i + g.length]?.line === f.line) g.push(c.fields[i + g.length]); this.w(`public ${this.tp(f.type)} ${g.map(q => this.nm(q.name) + (q.init ? ' = ' + this.x(q.init, 0, q.type) : '')).join(', ')};`, f.line); i += g.length; } }
    else for (const f of c.fields) { const inCtor = set.has(f.name); if (this.ts && inCtor) this.w(`${this.nm(f.name)}: ${this.tp(f.type)};`, f.line); else if (!inCtor) { const v = f.init ? this.x(f.init, 0, f.type) : this.zero(f.type); this.w(`${this.nm(f.name)}${this.ts ? ': ' + this.tp(f.type) : ''} = ${v};`, f.line); } }
    if (cs) c.ctors.forEach(m => this.method(m, `public ${c.name}(${this.params(m)})`)); else if (k.length) this.method(k[0], `constructor(${this.params(k[0], k.length > 1 ? k[k.length - 1].params.length : 99)})`, k.slice(1).map(m => m.line));
    c.methods.forEach((m, i) => { if (i || c.fields.length || c.ctors.length) this.w(''); this.method(m, cs ? `public ${this.tp(m.type)} ${this.fn(m.name)}(${this.params(m)})` : `${m.name}(${this.params(m)})${this.ts ? ': ' + this.tp(m.type) : ''}`); });
    this.ind--; this.w('}'); this.cls = null;
  }
  program() {
    const M = Object.values(this.c).find(c => c.methods.some(m => m.name === 'main')), main = M.methods.find(m => m.name === 'main'), types = Object.values(this.c).filter(c => c !== M && c.name !== 'Main' && (c.fields.length || c.methods.length || c.ctors.length)), cs = this.cs;
    const parts = [], part = f => { const o = this.out; this.out = []; f(); if (this.out.length) parts.push(this.out); this.out = o; };
    const statics = M.fields.filter(f => f.isStatic), funcs = [...M.methods.filter(m => m !== main)];
    if (!cs) types.forEach(c => part(() => this.klass(c)));
    if (statics.length) part(() => statics.forEach(f => { this.env = [{}]; const v = f.init ? this.x(f.init, 0, f.type) : this.zero(f.type); this.w(cs ? `${this.tp(f.type)} ${this.nm(f.name)} = ${v};` : `let ${this.nm(f.name)}${this.ts && v === 'null' ? ': ' + this.tp(f.type) + ' | null' : ''} = ${v};`, f.line); }));
    funcs.forEach(m => part(() => this.method(m, cs ? `${statics.length ? '' : 'static '}${this.tp(m.type)} ${this.fn(m.name)}(${this.params(m)})` : `function ${m.name}(${this.params(m)})${this.ts ? ': ' + this.tp(m.type) : ''}`)));
    const mp = parts.length; part(() => { this.mut = this.mutated(main.body); this.env = [{}]; main.body.body.forEach(s => this.st(s)); if (this.out.length) { this.out[0].l.push(main.line); this.out[this.out.length - 1].l.push(main.body.end); } });
    if (!cs && this.heap) parts.splice(mp, 0, HEAP[this.g].split('\n').map(t => ({ t, l: [] })));
    if (cs) types.forEach(c => part(() => this.klass(c)));
    if (cs && parts.some(p => p.some(x => /StringBuilder/.test(x.t)))) parts.unshift([{ t: 'using System.Text;', l: [] }]);
    return parts.flatMap((p, i) => i ? [{ t: '', l: [] }, ...p] : p);
  }
}
D.typeName = (t, lang) => { try { if (lang === 'java') return D._.typeStr(t); if (lang === 'js') { const s = new Gen({ [t.name]: 1 }, 'ts').tp(t, false); return /\[\]$/.test(s) ? 'Array' : s.replace(/<.*/, ''); } return new Gen({ [t.name]: 1 }, lang).tp(t, false); } catch (e) { return D._.typeStr(t); } };
D.translate = (classes, lang) => { const g = new Gen(classes, lang), out = g.program(); for (const [e, t] of g.seen) if (e.src && t.length < 90) e.src = t; return out; };
})(typeof globalThis !== 'undefined' ? globalThis : window);
