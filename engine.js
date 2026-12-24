/* A small Java interpreter that records memory (stack frames + heap) after every step.
   Sizes follow 64-bit HotSpot with compressed references: 12-byte object header,
   16-byte array header, 4-byte references, everything rounded up to 8 bytes. */
(function (root) {
'use strict';

class JavaError extends Error { constructor(name, msg, line) { super(msg); this.jname = name; this.line = line; } }
class Unsupported extends Error { constructor(msg, line) { super(msg); this.line = line; } }
class Limit extends Error {}

/* ---------- tokenizer ---------- */
const OPS = ['...', '<<=', '->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<'];
const ESC = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', 0: '\0', "'": "'", '"': '"', '\\': '\\' };
function tokenize(s) {
  const out = []; let i = 0, line = 1;
  while (i < s.length) {
    const c = s[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (s.startsWith('//', i)) { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (s.startsWith('/*', i)) { const e = s.indexOf('*/', i + 2); const end = e < 0 ? s.length : e + 2; for (; i < end; i++) if (s[i] === '\n') line++; continue; }
    const st = i;
    if (/[A-Za-z_$]/.test(c)) { while (i < s.length && /[\w$]/.test(s[i])) i++; out.push({ t: 'id', v: s.slice(st, i), line, p: st, e: i }); continue; }
    if (/\d/.test(c) || (c === '.' && /\d/.test(s[i + 1] || ''))) {
      const m = /^(0[xX][\da-fA-F_]+|0[bB][01_]+|(\d[\d_]*)?(\.\d[\d_]*|\.(?![\w.]))?([eE][+-]?\d+)?)([lLfFdD]?)/.exec(s.slice(i));
      i += m[0].length; out.push({ t: 'num', v: m[1].replace(/_/g, ''), suf: m[5].toLowerCase(), line, p: st, e: i }); continue;
    }
    if (c === '"' || c === "'") {
      let v = ''; i++;
      while (s[i] !== c) {
        if (i >= s.length || s[i] === '\n') throw new Unsupported('This quote is never closed', line);
        if (s[i] === '\\') { i++; if (s[i] === 'u') { v += String.fromCharCode(parseInt(s.slice(i + 1, i + 5), 16)); i += 5; } else { v += ESC[s[i]] ?? s[i]; i++; } }
        else v += s[i++];
      }
      i++; out.push({ t: c === '"' ? 'str' : 'chr', v, line, p: st, e: i }); continue;
    }
    const op = OPS.find(o => s.startsWith(o, i)) || c;
    if (!/[-+*/%=<>!&|^~?:;,.(){}[\]@]/.test(op[0])) throw new Unsupported(`Unexpected character ${op}`, line);
    i += op.length; out.push({ t: 'op', v: op, line, p: st, e: i });
  }
  out.push({ t: 'eof', v: 'end of code', line, p: i, e: i });
  return out;
}

/* ---------- parser ---------- */
const PRIM = new Set(['int', 'long', 'double', 'float', 'boolean', 'char', 'byte', 'short', 'void']);
const MODS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract', 'synchronized', 'sealed', 'transient', 'volatile']);
const BP = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '>>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const NOTSUP = { try: 'try / catch', switch: 0, instanceof: 'instanceof', interface: 'interface', enum: 'enum', record: 0 };

class Parser {
  constructor(src, toks) { this.src = src; this.k = toks || tokenize(src); this.i = 0; }
  get c() { return this.k[this.i]; }
  is(v) { const c = this.c; return c.v === v && (c.t === 'op' || c.t === 'id'); }
  at(n) { return this.k[Math.min(this.i + n, this.k.length - 1)]; }
  eat(v) { if (this.is(v)) { this.i++; return true; } return false; }
  need(v) { if (!this.eat(v)) { const prev = this.k[this.i - 1] || this.c; throw new Unsupported(`Expected “${v}” but found “${this.c.v}”`, v === ';' ? prev.line : this.c.line); } }
  id() { if (this.c.t !== 'id') throw new Unsupported(`Expected a name but found “${this.c.v}”`, this.c.line); return this.k[this.i++].v; }
  node(k, st, o) { return Object.assign({ k, line: st.line, p: st.p, src: this.src.slice(st.p, this.k[this.i - 1].e) }, o); }

  program() {
    const top = { name: 'Main', fields: [], methods: [], ctors: [], line: 1 }, classes = {};
    while (this.c.t !== 'eof') {
      if (this.is('import') || this.is('package')) { while (!this.eat(';')) { if (this.c.t === 'eof') this.need(';'); this.i++; } continue; }
      this.member(top, classes);
    }
    classes.Main = classes.Main ? merge(classes.Main, top) : top;
    return classes;
    function merge(a, b) { return { ...a, fields: [...b.fields, ...a.fields], methods: [...b.methods, ...a.methods] }; }
  }
  mods() { const m = new Set(); for (;;) { if (this.is('@')) { this.i++; this.id(); if (this.is('(')) while (!this.eat(')')) this.i++; } else if (this.c.t === 'id' && MODS.has(this.c.v)) m.add(this.k[this.i++].v); else return m; } }
  generics() { if (this.eat('<')) { let d = 1; while (d) { if (this.c.t === 'eof') this.need('>'); if (this.is('<')) d++; if (this.is('>')) d--; this.i++; } } }
  member(cls, classes) {
    const m = this.mods(), st = this.c;
    if (this.eat(';')) return;
    if (this.is('class')) return this.klass(classes);
    if (this.is('interface') || this.is('enum') || this.is('record')) throw new Unsupported(`${this.c.v} is not supported here yet. Use a class`, st.line);
    if (this.is('{')) throw new Unsupported('Initializer blocks are not supported', st.line);
    this.generics();
    if (this.c.v === cls.name && this.at(1).v === '(') {
      this.i++; const params = this.params(); const body = this.block();
      cls.ctors.push({ name: cls.name, params, body, line: st.line, cls: cls.name, ctor: true }); return;
    }
    const type = this.type(), name = this.id();
    if (this.is('(')) {
      const params = this.params();
      if (this.eat('throws')) { this.type(); while (this.eat(',')) this.type(); }
      const body = this.block();
      cls.methods.push({ name, params, type, body, line: st.line, cls: cls.name, isStatic: m.has('static') }); return;
    }
    let nm = name;
    for (;;) {
      let t = type; while (this.eat('[')) { this.need(']'); t = { ...t, dims: t.dims + 1 }; }
      const init = this.eat('=') ? this.init(t) : null;
      cls.fields.push({ name: nm, type: t, init, isStatic: m.has('static'), line: st.line });
      if (!this.eat(',')) break; nm = this.id();
    }
    this.need(';');
  }
  klass(classes) {
    const line = this.c.line; this.need('class'); const name = this.id(); this.generics();
    if (this.is('extends')) throw new Unsupported('Inheritance (extends) is not supported yet', line);
    if (this.eat('implements')) { this.type(); while (this.eat(',')) this.type(); }
    const c = { name, fields: [], methods: [], ctors: [], line }; classes[name] = c;
    this.need('{'); while (!this.eat('}')) { if (this.c.t === 'eof') this.need('}'); this.member(c, classes); }
  }
  params() {
    this.need('('); const ps = [];
    while (!this.is(')')) { this.mods(); let t = this.type(); if (this.eat('...')) t = { ...t, dims: t.dims + 1 }; const name = this.id(); while (this.eat('[')) { this.need(']'); t = { ...t, dims: t.dims + 1 }; } ps.push({ type: t, name }); if (!this.eat(',')) break; }
    this.need(')'); return ps;
  }
  type() {
    if (this.eat('?')) { if (this.eat('extends') || this.eat('super')) return this.type(); return { name: 'Object', args: [], dims: 0 }; }
    let name = this.id(); while (this.is('.') && this.at(1).t === 'id') { this.i++; name = this.id(); }
    const args = []; let dims = 0;
    if (this.eat('<')) { while (!this.is('>')) { args.push(this.type()); if (!this.eat(',')) break; } this.need('>'); }
    while (this.is('[') && this.at(1).v === ']') { this.i += 2; dims++; }
    return { name, args, dims };
  }
  tryType() { const s = this.i; try { return this.type(); } catch (e) { this.i = s; return null; } }
  isDecl() {
    if (this.c.t !== 'id') return false; const s = this.i, t = this.tryType();
    const ok = t && this.c.t === 'id' && this.c.v !== 'instanceof' && ['=', ';', ':', ',', '['].includes(this.at(1).v); this.i = s; return ok;
  }
  block() { const st = this.c; this.need('{'); const body = []; while (!this.is('}')) { if (this.c.t === 'eof') this.need('}'); body.push(this.stmt()); } const end = this.c.line; this.i++; return { k: 'block', body, line: st.line, end }; }
  init(t) { return this.is('{') ? this.arrlit(t) : this.expr(); }
  arrlit(t) {
    const st = this.c; this.need('{'); const el = { ...t, dims: t.dims - 1 }, items = [];
    while (!this.is('}')) { items.push(this.init(el)); if (!this.eat(',')) break; } this.need('}');
    return this.node('arrlit', st, { items, type: t });
  }
  decl() {
    const st = this.c, type = this.type(), vars = [];
    do { const name = this.id(); let t = type; while (this.eat('[')) { this.need(']'); t = { ...t, dims: t.dims + 1 }; } vars.push({ name, type: t, init: this.eat('=') ? this.init(t) : null }); } while (this.eat(','));
    return this.node('decl', st, { vars });
  }
  stmt() {
    const st = this.c;
    if (this.is('{')) return this.block();
    if (this.eat(';')) return { k: 'empty', line: st.line };
    if (st.t === 'id' && this.at(1).v === ':' && this.at(2).v !== ':') { const l = this.id(); this.need(':'); const s = this.stmt(); s.label = l; return s; }
    if (st.t === 'id') switch (st.v) {
      case 'if': { this.i++; this.need('('); const c = this.expr(); this.need(')'); const a = this.stmt(); const b = this.eat('else') ? this.stmt() : null; return { k: 'if', c, a, b, line: st.line }; }
      case 'while': { this.i++; this.need('('); const c = this.expr(); this.need(')'); return { k: 'while', c, body: this.stmt(), line: st.line }; }
      case 'do': { this.i++; const body = this.stmt(); const l = this.c.line; this.need('while'); this.need('('); const c = this.expr(); this.need(')'); this.need(';'); return { k: 'do', c, body, line: st.line, cl: l }; }
      case 'for': {
        this.i++; this.need('('); this.mods();
        if (this.isDecl()) {
          const s = this.i, t = this.type(), n = this.id();
          if (this.eat(':')) { const it = this.expr(); this.need(')'); return { k: 'each', type: t, name: n, it, body: this.stmt(), line: st.line }; }
          this.i = s;
        }
        let init = []; if (!this.is(';')) { if (this.isDecl()) init = [this.decl()]; else do { const e = this.expr(); init.push({ k: 'expr', e, line: st.line }); } while (this.eat(',')); }
        this.need(';'); const c = this.is(';') ? null : this.expr(); this.need(';');
        const up = []; while (!this.is(')')) { up.push(this.expr()); if (!this.eat(',')) break; } this.need(')');
        return { k: 'for', init, c, up, body: this.stmt(), line: st.line };
      }
      case 'return': { this.i++; const e = this.is(';') ? null : this.expr(); this.need(';'); return { k: 'return', e, line: st.line }; }
      case 'break': case 'continue': { this.i++; const l = this.c.t === 'id' ? this.id() : null; this.need(';'); return { k: st.v, to: l, line: st.line }; }
      case 'throw': { this.i++; const e = this.expr(); this.need(';'); return { k: 'throw', e, line: st.line }; }
      case 'switch': return this.switch_();
      case 'final': this.i++; return this.stmt();
      case 'try': throw new Unsupported('try / catch is not supported yet. Remove it to trace this code', st.line);
      case 'class': throw new Unsupported('Move this class out of the method', st.line);
    }
    if (this.isDecl()) { const d = this.decl(); this.need(';'); return d; }
    const e = this.expr(); this.need(';'); return { k: 'expr', e, line: st.line };
  }
  switch_() {
    const st = this.c; this.i++; this.need('('); const e = this.expr(); this.need(')'); this.need('{'); const cases = [];
    while (!this.eat('}')) {
      const cs = { vals: [], body: [], arrow: false, line: this.c.line };
      if (this.eat('default')) cs.def = true; else { this.need('case'); do cs.vals.push(this.tern()); while (this.eat(',')); }
      if (this.eat('->')) { cs.arrow = true; cs.body.push(this.stmt()); }
      else { this.need(':'); while (!this.is('case') && !this.is('default') && !this.is('}')) cs.body.push(this.stmt()); }
      cases.push(cs);
    }
    return { k: 'switch', e, cases, line: st.line };
  }
  expr() {
    const st = this.c;
    if (this.isLambda()) {
      const ps = [];
      if (this.eat('(')) { while (!this.is(')')) { if (this.at(1).v !== ',' && this.at(1).v !== ')') this.type(); ps.push(this.id()); if (!this.eat(',')) break; } this.need(')'); } else ps.push(this.id());
      this.need('->'); const body = this.is('{') ? this.block() : this.expr(); return this.node('lambda', st, { ps, body });
    }
    const l = this.tern(); const o = this.c;
    let op = null;
    if (o.t === 'op') {
      if (/^(=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<=)$/.test(o.v)) { op = o.v; this.i++; }
      else if (o.v === '>' && this.at(1).v === '>=' && this.at(1).p === o.e) { op = '>>='; this.i += 2; }
      else if (o.v === '>' && this.at(1).v === '>' && this.at(2).v === '>=') { op = '>>>='; this.i += 3; }
    }
    if (op) { if (!['name', 'index', 'field'].includes(l.k)) throw new Unsupported('The left side of this assignment cannot be assigned', st.line); const r = this.expr(); return this.node('assign', st, { op, l, r }); }
    return l;
  }
  isLambda() {
    if (this.c.t === 'id' && this.at(1).v === '->') return true;
    if (!this.is('(')) return false; let d = 0, j = this.i;
    for (; j < this.k.length; j++) { const t = this.k[j]; if (t.t === 'op') { if (t.v === '(') d++; if (t.v === ')' && --d === 0) break; } }
    return this.k[j + 1]?.v === '->' && this.k[j + 1].t === 'op';
  }
  tern() { const st = this.c, c = this.bin(0); if (this.eat('?')) { const a = this.expr(); this.need(':'); const b = this.expr(); return this.node('cond', st, { c, a, b }); } return c; }
  binop() {
    const t = this.c; if (t.t !== 'op') { if (t.v === 'instanceof') throw new Unsupported('instanceof is not supported yet', t.line); return null; }
    if (t.v === '>') { const a = this.at(1), b = this.at(2); if (a.v === '>' && a.p === t.e) { if (b.v === '>=' && b.p === a.e) return null; return b.v === '>' && b.p === a.e ? ['>>>', 3] : ['>>', 2]; } if (a.v === '>=' && a.p === t.e) return null; }
    return BP[t.v] ? [t.v, 1] : null;
  }
  bin(min) {
    const st = this.c; let l = this.unary();
    for (;;) { const o = this.binop(); if (!o || BP[o[0]] <= min) return l; this.i += o[1]; const r = this.bin(BP[o[0]]); l = this.node('bin', st, { op: o[0], l, r }); }
  }
  unary() {
    const st = this.c;
    if (st.t === 'op') {
      if (['++', '--'].includes(st.v)) { this.i++; const e = this.unary(); return this.node('pre', st, { op: st.v, e }); }
      if (st.v === '-' && this.at(1).t === 'num') { this.i++; const n = this.unary(); if (n.k === 'lit') return this.node('lit', st, { v: neg(n.v) }); return this.node('un', st, { op: '-', e: n }); }
      if (['-', '+', '!', '~'].includes(st.v)) { this.i++; const e = this.unary(); return this.node('un', st, { op: st.v, e }); }
      if (st.v === '(') {
        const s = this.i; this.i++; const t = this.c.t === 'id' && this.tryType();
        if (t && this.eat(')')) { const n = this.c; if (PRIM.has(t.name) && !t.dims || t.dims || (/^[A-Z]/.test(t.name) && (n.t !== 'op' || n.v === '(') && n.t !== 'eof')) { const e = this.unary(); return this.node('cast', st, { type: t, e }); } }
        this.i = s;
      }
    }
    return this.postfix();
  }
  args() { this.need('('); const a = []; while (!this.is(')')) { a.push(this.expr()); if (!this.eat(',')) break; } this.need(')'); return a; }
  postfix() {
    const st = this.c; let e = this.primary();
    for (;;) {
      if (this.eat('.')) { this.generics(); const n = this.id(); e = this.is('(') ? this.node('call', st, { o: e, name: n, args: this.args() }) : this.node('field', st, { o: e, name: n }); e.src = this.src.slice(st.p, this.k[this.i - 1].e); }
      else if (this.eat('[')) { const i = this.expr(); this.need(']'); e = this.node('index', st, { o: e, i }); }
      else if (this.is('++') || this.is('--')) { const op = this.c.v; this.i++; e = this.node('post', st, { op, e }); }
      else if (this.eat('::')) { const n = this.id(); e = this.node('mref', st, { cls: e.name, name: n }); }
      else return e;
    }
  }
  primary() {
    const t = this.c; this.i++;
    if (t.t === 'num') return this.node('lit', t, { v: num(t) });
    if (t.t === 'str') return this.node('lit', t, { v: S(t.v) });
    if (t.t === 'chr') return this.node('lit', t, { v: V('char', t.v.charCodeAt(0)) });
    if (t.t === 'op' && t.v === '(') { const e = this.expr(); this.need(')'); return e; }
    if (t.t === 'id') {
      if (t.v === 'true' || t.v === 'false') return this.node('lit', t, { v: B(t.v === 'true') });
      if (t.v === 'null') return this.node('lit', t, { v: NULL });
      if (t.v === 'this') return this.is('(') ? (() => { throw new Unsupported('Calling this(...) is not supported yet', t.line); })() : this.node('this', t, {});
      if (t.v === 'new') return this.new_(t);
      if (t.v === 'switch') throw new Unsupported('switch as an expression is not supported yet', t.line);
      if (PRIM.has(t.v)) { this.i--; const ty = this.type(); if (this.is('::')) return { k: 'name', name: ty.name }; throw new Unsupported(`Unexpected “${t.v}”`, t.line); }
      if (this.is('(')) { const args = this.args(); return this.node('call', t, { o: null, name: t.v, args }); }
      return this.node('name', t, { name: t.v });
    }
    throw new Unsupported(`Unexpected “${t.v}”`, t.line);
  }
  new_(st) {
    let name = this.id(); while (this.eat('.')) name = this.id();
    const args = []; if (this.eat('<')) { while (!this.is('>')) { args.push(this.type()); if (!this.eat(',')) break; } this.need('>'); }
    const type = { name, args, dims: 0 };
    if (this.is('[')) {
      const sizes = []; let dims = 0;
      while (this.eat('[')) { dims++; if (!this.eat(']')) { sizes.push(this.expr()); this.need(']'); } if (this.is('[') && 0) break; }
      const t = { ...type, dims }; if (this.is('{')) return this.arrlit(t); return this.node('newarr', st, { type: t, sizes });
    }
    const a = this.args(); if (this.is('{')) throw new Unsupported('Anonymous classes are not supported yet. Use a lambda', st.line);
    return this.node('new', st, { type, args: a });
  }
}

/* ---------- values ---------- */
const V = (k, v) => ({ k, v }), I = v => V('int', v | 0), B = v => V('boolean', !!v), S = v => V('str', v), D = v => V('double', v), L = v => V('long', BigInt.asIntN(64, v)), NULL = { k: 'null' }, VOID = { k: 'void' };
const R = o => ({ k: 'ref', o });
function num(t) {
  if (/^0[xb]/i.test(t.v)) { const b = BigInt(t.v); return t.suf === 'l' ? L(b) : I(Number(BigInt.asIntN(32, b))); }
  if (t.suf === 'l') return L(BigInt(t.v)); if (/[.eE]/.test(t.v) || t.suf) return D(parseFloat(t.v));
  const n = Number(t.v); if (n > 2147483648) throw new Unsupported(`${t.v} is too large for int. Write ${t.v}L`, t.line); return { k: 'int', v: n };
}
function neg(v) { return v.k === 'long' ? L(-v.v) : v.k === 'double' ? D(-v.v) : I(-v.v); }
const isNum = v => v.k === 'int' || v.k === 'long' || v.k === 'double' || v.k === 'char';
const toD = v => Number(v.v), toL = v => typeof v.v === 'bigint' ? v.v : BigInt(Math.trunc(v.v));
const BOX = { Integer: 'int', Long: 'long', Double: 'double', Character: 'char', Boolean: 'boolean', float: 'double', Float: 'double', byte: 'int', short: 'int', Byte: 'int', Short: 'int' };
const tn = t => t.dims ? null : (BOX[t.name] || t.name);
const typeStr = t => t.name + (t.args?.length ? '<' + t.args.map(typeStr).join(', ') + '>' : '') + '[]'.repeat(t.dims || 0);
const hex = n => '0x' + n.toString(16).toUpperCase();
const al8 = n => (n + 7) & ~7;
const ESIZE = { int: 4, long: 8, double: 8, float: 4, boolean: 1, char: 2, byte: 1, short: 2 };
const esize = t => t.dims ? 4 : ESIZE[t.name] || 4;
const cap16 = c => 16 + 4 * c;
function dstr(n) { if (Number.isInteger(n) && Math.abs(n) < 1e7) return n.toFixed(1); if (n === Infinity) return 'Infinity'; if (n === -Infinity) return '-Infinity'; if (isNaN(n)) return 'NaN'; const a = Math.abs(n); if (a >= 1e7 || a < 1e-3) { let s = n.toExponential().replace('e+', 'E').replace('e', 'E'); if (!/\./.test(s)) s = s.replace('E', '.0E'); return s; } return String(n); }

/* ---------- interpreter ---------- */
const CMP = new Set(['<', '>', '<=', '>=', '==', '!=']);
const COLL = { ArrayList: 'list', LinkedList: 'linked', Stack: 'stack', Vector: 'list', ArrayDeque: 'deque', PriorityQueue: 'pq', HashMap: 'map', LinkedHashMap: 'map', TreeMap: 'map', HashSet: 'set', LinkedHashSet: 'set', TreeSet: 'set', StringBuilder: 'sb', StringBuffer: 'sb' };

/* How each runtime lays objects out. The v8 and net numbers were measured in Node 22 and .NET 8 (64-bit). */
const PRIMES = [3, 7, 11, 17, 23, 29, 37, 47, 59, 71, 89, 107, 131, 163, 197, 239, 293, 353, 431, 521, 631, 761, 919, 1103, 1327, 1597, 1931, 2333, 2801, 3371, 4049, 4861, 5839, 7013, 8419, 10103, 12143, 14591, 17519, 21023, 25229, 30293, 36353, 43627, 52361, 62851];
const nextPrime = n => PRIMES.find(p => p >= n) || n | 1;
const NES = { ...ESIZE, char: 2 }, nsize = t => !t || t.dims ? 8 : BOX[t.name] || NES[t.name] ? NES[BOX[t.name] || t.name] || 8 : 8;
const MODEL = {
  java: { ref: 4, start: 'The JVM starts main and pushes the first stack frame.' },
  v8: { ref: 8, start: 'The script starts. Its top-level variables live in the first frame.' },
  net: { ref: 8, start: 'The .NET runtime starts Main and pushes the first stack frame.' },
};
const NAMES = {
  v8: { ArrayList: 'Array', LinkedList: 'Array', Stack: 'Array', ArrayDeque: 'Array', Vector: 'Array', PriorityQueue: 'Heap', HashMap: 'Map', LinkedHashMap: 'Map', TreeMap: 'Map', HashSet: 'Set', LinkedHashSet: 'Set', TreeSet: 'Set', StringBuilder: 'Array of strings', StringBuffer: 'Array of strings' },
  net: { ArrayList: 'List', LinkedList: 'LinkedList', ArrayDeque: 'Stack', HashMap: 'Dictionary', LinkedHashMap: 'Dictionary', TreeMap: 'SortedDictionary', LinkedHashSet: 'HashSet', TreeSet: 'SortedSet' }, java: {},
};
const v8arr = cap => 32 + (cap ? 16 + 8 * cap : 0), v8cap = n => n + (n >> 1) + 16;
class VM {
  constructor(classes, o = {}) {
    this.o = o; this.model = o.model || 'java'; this.M = MODEL[this.model]; this.classes = classes; this.trace = !!o.trace; this.N = o.N ?? 8;
    this.maxSteps = o.maxSteps || 3000; this.maxOps = o.maxOps || 1.5e6; this.maxDepth = o.maxDepth || 400;
    this.stack = []; this.heap = []; this.temps = []; this.steps = []; this.out = []; this.notes = []; this.touch = []; this.wrote = []; this.cmps = [];
    this.next = 0x1000; this.oid = 0; this.ops = 0; this.quiet = 0; this.total = 0; this.peak = 0; this.maxLive = 0; this.maxStackDepth = 0; this.hits = {}; this.opsBase = 0; this.memBase = 0;
    this.statics = {};
  }
  /* memory */
  alloc(o) { o.id = ++this.oid; o.addr = this.next; o.size = this.sizeOf(o); o.ver = 0; this.next += o.kind === 'arr' || o.kind === 'obj' ? Math.max(16, o.size) : Math.max(4096, o.size); /* room to grow, so blocks never overlap */ this.heap.push(o); this.total += o.size; if (this.heap.length > 60000) throw new Limit('memory'); return R(o); }
  sizeOf(o) {
    if (this.model === 'v8') switch (o.kind) {
      case 'arr': return v8arr(o.d.length); case 'obj': return 24 + 8 * o.cls.fields.filter(f => !f.isStatic).length;
      case 'list': case 'stack': case 'deque': case 'linked': return v8arr(o.cap || 0); case 'pq': return 40 + v8arr(o.cap || 0); case 'sb': return v8arr(o.cap || 0);
      case 'map': case 'set': { const c = o.m.mcap; return 32 + 16 + 8 * (3 + c / 2 + c * (o.kind === 'map' ? 3 : 2)); }
    }
    if (this.model === 'net') {
      const E = o.ta?.[0], a = n => al8(24 + n);
      switch (o.kind) {
        case 'arr': return a(o.d.length * nsize(o.elem)); case 'obj': return Math.max(24, al8(16 + o.cls.fields.filter(f => !f.isStatic).reduce((s, f) => s + nsize(f.type), 0)));
        case 'list': case 'stack': return 32 + (o.cap ? a(o.cap * nsize(E)) : 0); case 'deque': return (o.isQ ? 40 : 32) + (o.cap ? a(o.cap * nsize(E)) : 0); case 'linked': return 48 + 48 * o.d.length;
        case 'pq': { const P = o.ta?.[1] || E, w = Math.max(nsize(E), nsize(P)); return 48 + (o.cap ? a(o.cap * Math.ceil((nsize(E) + nsize(P)) / w) * w) : 0); }
        case 'map': case 'set': { const m = o.m, k = nsize(E), v = o.kind === 'map' ? nsize(o.ta?.[1]) : 0, w = Math.max(4, k, v); if (m.type === 'tree') return 48 + 48 * m.n; const ent = Math.ceil((Math.ceil((8 + k) / Math.max(4, v || 4)) * Math.max(4, v || 4) + v) / w) * w; return (o.kind === 'map' ? 80 : 64) + (m.mcap ? a(4 * m.mcap) + a(ent * m.mcap) : 0); }
        case 'sb': return 48 + a(2 * Math.max(16, o.s.length));
      }
    }
    switch (o.kind) {
      case 'arr': return al8(16 + o.d.length * esize(o.elem));
      case 'obj': return al8(12 + o.cls.fields.filter(f => !f.isStatic).reduce((s, f) => s + esize(f.type), 0));
      case 'list': case 'stack': return 24 + al8(cap16(o.cap));
      case 'deque': return 24 + al8(cap16(o.cap));
      case 'linked': return 32 + 24 * o.d.length;
      case 'pq': return 32 + al8(cap16(o.cap));
      case 'map': case 'set': { const m = o.m, t = m.type; const b = t === 'tree' ? 48 + 40 * m.n : (t === 'linked' ? 56 : 48) + (m.table ? al8(cap16(m.cap)) : 0) + (t === 'linked' ? 40 : 32) * m.n; return b + (o.kind === 'set' ? 16 : 0); }
      case 'sb': return 24 + al8(16 + Math.max(16, o.s.length));
    }
    return 16;
  }
  mut(o) { o.ver++; const s = this.sizeOf(o); if (s !== o.size) { this.total += s - o.size; o.size = s; } }
  stackBytes() { let s = 0; for (const f of this.stack) { s += 48; for (const sc of f.scopes) s += 8 * sc.size; } return s; }
  mem() {
    if (this.trace) return; const b = this.total + this.stackBytes();
    if (b > this.peak + Math.max(0, this.peak - this.memBase) * .02) { this.sweep(true); this.peak = Math.max(this.peak, this.total + this.stackBytes()); }
  }
  sweep(drop) {
    const seen = new Set(), q = []; const add = v => { if (v && v.k === 'tup') return v.v.forEach(add); if (v && v.k === 'ref' && !seen.has(v.o)) { seen.add(v.o); q.push(v.o); } };
    for (const f of this.stack) { for (const sc of f.scopes) for (const x of sc.values()) add(x.v); if (f.self) add(f.self); if (f.ret) add(f.ret); }
    for (const c in this.statics) for (const n in this.statics[c]) add(this.statics[c][n].v); this.temps.forEach(add);
    while (q.length) { const o = q.pop(); if (o.d) o.d.forEach(add); if (o.f) for (const n in o.f) add(o.f[n]); if (o.m) o.m.each(e => { add(e.k); add(e.v); }); }
    if (drop) { this.heap = this.heap.filter(o => seen.has(o)); this.total = this.heap.reduce((s, o) => s + o.size, 0); }
    return seen;
  }
  /* snapshots */
  note(t, m) { if (this.trace && !this.quiet) this.notes.push(m ? { t, m } : { t }); }
  tch(o, i, w) { if (this.trace && !this.quiet) this.touch.push({ id: o.id, i, w: !!w }); }
  tick(n = 1) { this.ops += n; if (this.ops > this.maxOps) throw new Limit('ops'); }
  sv(v) { if (!v) return { k: 'unset' }; if (v.k === 'ref') return { k: 'ref', id: v.o.id }; if (v.k === 'null') return { k: 'null' }; if (v.k === 'str') return { k: 'str', s: v.v }; if (v.k === 'char') return { k: 'char', s: v.v ? String.fromCharCode(v.v) : '\\0' }; if (v.k === 'ent') return { k: 'x', s: this.str(v.e.k) + '=' + this.str(v.e.v) }; if (v.k === 'fn') return { k: 'x', s: 'lambda' }; return { k: v.k, s: this.str(v) }; }
  ser(o) {
    if (o.cache && o.cver === o.ver) return o.cache;
    const r = { id: o.id, addr: o.addr, kind: o.kind, title: o.title, size: o.size };
    if (o.d) { r.cells = o.d.map(x => this.sv(x)); if (o.cap != null) r.cap = o.cap; }
    if (o.kind === 'arr') r.es = this.model === 'java' ? esize(o.elem) : this.model === 'v8' ? 8 : nsize(o.elem);
    if (o.f) r.fields = o.cls.fields.filter(f => !f.isStatic).map(f => ({ n: f.name, v: this.sv(o.f[f.name]) }));
    if (o.m) { r.cap = this.model === 'java' ? (o.m.table ? o.m.cap : 0) : o.m.mcap; r.unit = { java: 'buckets', v8: 'entry slots', net: 'entry slots' }[this.model]; r.mt = o.m.type; r.isSet = o.kind === 'set'; r.ents = []; o.m.each((e, b) => r.ents.push({ b, lab: o.m.label(e, b), k: this.sv(e.k), v: this.sv(e.v), ks: this.str(e.k) })); }
    if (o.kind === 'sb') r.s = o.s;
    o.cache = r; o.cver = o.ver; return r;
  }
  snap(kind, line, x = {}) {
    this.hits[line] = (this.hits[line] || 0) + (kind === 'stmt' || kind === 'cond' ? 1 : 0);
    this.maxStackDepth = Math.max(this.maxStackDepth, this.stack.length);
    this.mem();
    if (!this.trace || this.quiet) { this.notes = []; return; }
    if (this.o.maxMs && !(this.steps.length & 31) && Date.now() - (this.t0 = this.t0 || Date.now()) > this.o.maxMs) throw new Limit('time'); if (this.steps.length >= this.maxSteps) throw new Limit('steps');
    const f = this.stack[this.stack.length - 1]; if (f) f.line = line;
    const live = this.sweep(false); let gone = 0; const heap = []; let bytes = 0;
    const dead = this.heap.filter(o => !live.has(o));
    if (dead.length > 6) { const cut = new Set(dead.slice(0, dead.length - 6)); this.heap = this.heap.filter(o => !cut.has(o)); this.collected = (this.collected || 0) + cut.size; }
    for (const o of this.heap) { const s = this.ser(o); if (live.has(o)) { heap.push(s); bytes += o.size; } else { heap.push({ ...s, dead: true }); gone++; } }
    this.maxLive = Math.max(this.maxLive, bytes);
    this.steps.push({ kind, line, heap, bytes, gone, collected: this.collected || 0, ops: this.ops, hit: { ...this.hits }, out: this.out.length,
      frames: this.stack.map((fr, fi) => ({ name: fr.name, m: fr.m, line: fr.line, self: fr.self ? this.sv(fr.self) : null, ret: fr.ret && fr.ret.k !== 'void' ? this.sv(fr.ret) : null, vars: fr.scopes.slice(fr.base || 0).flatMap(sc => [...sc.values()].filter(v => v.v?.k !== 'lfn').map(v => ({ n: v.n, t: v.t ? this.tname(v.t) : '', v: this.sv(v.v) }))) })),
      statics: Object.values(this.statics).flatMap(c => Object.values(c).filter(v => v.n !== 'N').map(v => ({ n: v.n, t: this.tname(v.t), v: this.sv(v.v) }))),
      notes: this.notes, touch: this.touch, wrote: this.wrote, ...x });
    this.notes = []; this.touch = []; this.wrote = []; this.cmps = [];
  }
  /* run */
  run() {
    const res = { ok: true };
    try {
      this.statics.Main = {}; this.statics.Main.N = { n: 'N', t: { name: 'int', dims: 0 }, v: I(this.N) };
      const boot = { name: 'static init', m: '', cls: this.classes.Main, scopes: [new Map()], line: 1 };
      this.stack.push(boot); this.quiet++;
      for (const c of Object.values(this.classes)) { this.statics[c.name] = this.statics[c.name] || {}; for (const f of c.fields) if (f.isStatic) { boot.cls = c; this.statics[c.name][f.name] = { n: f.name, t: f.type, v: this.dflt(f.type) }; if (f.init) this.statics[c.name][f.name].v = this.co(this.ev(f.init), f.type); } }
      this.quiet--; this.stack.pop(); this.notes = []; this.ops = 0;
      let main = null; for (const c of Object.values(this.classes)) main = main || c.methods.find(m => m.name === 'main' || (m.name === 'Main' && c.lang));
      if (!main) throw new Unsupported('There is no main method to start from', 1);
      this.invoke(main, main.params.map(() => NULL), null, main.line);
    } catch (e) {
      const line = e.line || this.stack[this.stack.length - 1]?.line || 1;
      if (e instanceof RangeError && /call stack/i.test(e.message)) e = new JavaError('StackOverflowError', 'The recursion never stopped', line);
      if (e instanceof JavaError) { this.quiet = 0; res.ok = false; res.error = { type: 'java', name: e.jname, msg: e.message, line }; this.notes.push({ t: `${e.jname}: ${e.message}` }); this.maxSteps++; if (this.trace) this.snap('error', line, { error: e.jname }); }
      else if (e instanceof Limit) { res.ok = false; res.error = { type: 'limit', msg: e.message, line }; }
      else if (e instanceof Unsupported) { res.ok = false; res.error = { type: 'unsupported', msg: e.message, line }; }
      else throw e;
    }
    res.model = this.model; Object.assign(res, { steps: this.steps, out: this.out, ops: this.ops, hits: this.hits, opsUsed: this.ops - this.opsBase, extra: Math.max(0, this.peak - this.memBase), maxLive: this.maxLive, depth: this.maxStackDepth });
    return res;
  }
  get fr() { return this.stack[this.stack.length - 1]; }
  invoke(m, args, self, line) {
    const top = this.stack.length === 1 && /^[mM]ain$/.test(this.fr.m) && !m.ctor && !this.quiet;
    if (top) { this.sweep(true && !this.trace); this.opsBase = this.ops; if (!this.trace) { this.memBase = this.total + this.stackBytes(); this.peak = this.memBase; } }
    if (this.stack.length >= this.maxDepth) throw new JavaError('StackOverflowError', `The call stack is ${this.stack.length} frames deep and still growing. Check the base case`, line);
    const sc = new Map(); m.params.forEach((p, i) => sc.set(p.name, { n: p.name, t: p.type, v: this.co(args[i], p.type) }));
    const f = { name: m.ctor ? `new ${m.name}` : m.name, m: m.name, cls: this.classes[m.cls], scopes: [sc], self, line: m.line };
    this.stack.push(f); const nt = this.temps.length;
    if (this.stack.length > 1) this.note(m.ctor ? `Constructor call: a new frame is pushed for ${f.name}(${this.argStr(m, sc)}). “this” points at the new object.` : `Call: a new stack frame is pushed for ${m.name}(${this.argStr(m, sc)}).`);
    else this.note(this.M.start);
    if (m.ctor || this.stack.length > 0) this.snap('call', m.line);
    const r = this.exec(m.body);
    let v = r && r.ret ? r.ret : VOID;
    /* half-written code in the live editor: a method with no return yet gives 0, false or null, so you still see the rest */
    if (v === VOID && this.o.lax && m.type && !['void', 'var'].includes(tn(m.type))) { const t = tn(m.type); v = m.type.dims ? NULL : { int: I(0), long: L(0), double: D(0), boolean: B(false), bool: B(false), char: V('char', 0) }[t] || NULL; this.o.lax(m.name); }
    if (!r) { this.note(this.stack.length === 1 ? 'main is finished. The program ends and all its memory is released.' : `${f.name} is finished. Its frame is popped and its locals disappear.`); this.snap('ret', m.body.end); }
    this.temps.length = nt; this.stack.pop();
    if (this.stack.length && v !== VOID && !this.quiet) this.note(`${m.name}(…) handed back ${this.show(v)} and its frame was popped.`);
    return v === VOID ? v : this.co(v, m.type);
  }
  argStr(m, sc) { return m.params.map(p => `${p.name} = ${this.show(sc.get(p.name).v)}`).join(', '); }
  show(v) { if (v.k === 'ref') return `reference ${hex(v.o.addr)}`; if (v.k === 'null') return 'null'; if (v.k === 'str') return JSON.stringify(v.v); if (v.k === 'char') return `'${v.v ? String.fromCharCode(v.v) : '\\0'}'`; return this.str(v); }

  /* statements */
  exec(s) {
    const F = this.fr;
    switch (s.k) {
      case 'block': { F.scopes.push(new Map()); if (s.fns) s.fns.forEach(m => F.scopes[F.scopes.length - 1].set(m.name, { n: m.name, t: null, v: { k: 'lfn', m, scopes: null } })); let r; for (const x of s.body) { r = this.exec(x); if (r) break; } F.scopes.pop(); return r; }
      case 'empty': return;
      case 'decl': F.line = s.line; this.tick(); this.decl(s); this.snap('stmt', s.line); return;
      case 'expr': F.line = s.line; this.tick(); this.ev(s.e); this.snap('stmt', s.line); return;
      case 'if': return this.cond(s.c, s.line, 'if', s.b) ? this.exec(s.a) : s.b ? this.exec(s.b) : undefined;
      case 'while': while (this.cond(s.c, s.line, 'loop')) { const r = this.loop(this.exec(s.body), s); if (r === 'b') break; if (r) return r; } return;
      case 'do': do { const r = this.loop(this.exec(s.body), s); if (r === 'b') break; if (r) return r; } while (this.cond(s.c, s.cl, 'loop')); return;
      case 'for': {
        F.scopes.push(new Map()); let out;
        for (const x of s.init) this.exec(x);
        while (!s.c || this.cond(s.c, s.line, 'loop')) {
          const r = this.loop(this.exec(s.body), s); if (r === 'b') break; if (r) { out = r; break; }
          if (s.up.length) { F.line = s.line; this.tick(); s.up.forEach(u => this.ev(u)); this.snap('stmt', s.line); }
        }
        F.scopes.pop(); return out;
      }
      case 'each': {
        F.line = s.line; const it = this.ev(s.it); this.nn(it, s.line); this.temps.push(it); const arr = this.iter(it, s.line); let out, n = 0; const o = it.o, len = o.d ? o.d.length : -1;
        F.scopes.push(new Map());
        for (const x of arr) {
          if (o.kind !== 'arr' && len >= 0 && o.d.length !== len) throw new JavaError('ConcurrentModificationException', 'The collection changed while the loop was reading it', s.line);
          this.tick(); const v = this.co(x, s.type); F.scopes[F.scopes.length - 1].set(s.name, { n: s.name, t: s.type, v }); this.wr(s.name);
          this.note(`Loop takes item ${n + 1} of ${arr.length}: ${s.name} = ${this.show(v)}.`); if (o.d) this.tch(o, n); else if (o.m) this.tch(o, this.str(x.k === 'ent' ? x.e.k : x)); n++;
          this.snap('stmt', s.line);
          const r = this.loop(this.exec(s.body), s); if (r === 'b') break; if (r) { out = r; break; }
        }
        F.scopes.pop(); this.temps.pop(); if (!out) { this.note('No items left, so the loop ends.'); this.snap('stmt', s.line); } return out;
      }
      case 'return': { F.line = s.line; this.tick(); const v = s.e ? this.ev(s.e) : VOID; F.ret = v; this.note(v === VOID ? `Return: ${F.name}’s frame is about to be popped.` : `Return ${this.show(v)}. ${F.name}’s frame is about to be popped.`); this.snap(this.stack.length ? 'ret' : 'stmt', s.line); this.hits[s.line] = (this.hits[s.line] || 0) + 1; return { ret: v }; }
      case 'break': this.tick(); this.note('break: leave the loop now.'); this.snap('stmt', s.line); return { b: 1, to: s.to };
      case 'continue': this.tick(); this.note('continue: skip to the next round of the loop.'); this.snap('stmt', s.line); return { c: 1, to: s.to };
      case 'throw': { F.line = s.line; if (s.e.k === 'new') { const a = s.e.args[0]; throw new JavaError(s.e.type.name, a ? this.str(this.ev(a)) : 'thrown by your code', s.line); } throw new Unsupported('Throw a new exception directly', s.line); }
      case 'switch': {
        F.line = s.line; this.tick(); const v = this.ev(s.e); let on = false; this.note(`switch looks for ${this.show(v)}.`); this.snap('stmt', s.line);
        let hit = s.cases.findIndex(c => c.vals.some(x => this.same(this.ev(x), v))); if (hit < 0) hit = s.cases.findIndex(c => c.def);
        if (hit < 0) return; F.scopes.push(new Map()); let r;
        for (let i = hit; i < s.cases.length && !r; i++) { for (const x of s.cases[i].body) { r = this.exec(x); if (r) break; } if (s.cases[i].arrow) break; }
        F.scopes.pop(); if (r && r.b && !r.to) return; return r;
      }
    }
    throw new Unsupported(`Cannot run this statement`, s.line);
  }
  loop(r, s) { if (!r) return; if (r.ret) return r; if (r.to && r.to !== s.label) return r; return r.b ? 'b' : undefined; }
  cond(e, line, type, hasElse) {
    this.fr.line = line; this.tick(); this.cmps = []; const v = this.ev(e); if (v.k !== 'boolean') throw new Unsupported('A condition must be true or false', line);
    if (!this.cmps.length) this.cmps.push(`${e.src} is ${v.v}`);
    const c = this.cmps.join('. ');
    this.note(`${c}. ${type === 'loop' ? (v.v ? 'So the loop body runs.' : 'So the loop stops.') : v.v ? 'So the if block runs.' : hasElse ? 'So it goes to else.' : 'So the if block is skipped.'}`);
    this.snap('cond', line, { cond: v.v, csrc: e.src }); return v.v;
  }
  decl(s) {
    for (const d of s.vars) {
      const v = d.init ? this.co(this.ev(d.init), d.type) : undefined;
      const t = d.type.name === 'var' && v ? { name: v.k === 'ref' ? v.o.title : v.k === 'str' ? 'String' : v.k, args: [], dims: 0 } : d.type;
      this.fr.scopes[this.fr.scopes.length - 1].set(d.name, { n: d.name, t, v }); this.wr(d.name);
      this.note(v ? v.k === 'ref' ? `${d.name} is a local on the stack. It holds only the address ${hex(v.o.addr)}. The object itself is on the heap.` : `New local ${d.name} = ${this.show(v)}, stored directly in ${this.fr.name}’s frame.` : `New local ${d.name}, no value yet.`);
    }
  }
  wr(n) { if (this.trace && !this.quiet) this.wrote.push(this.stack.length - 1 + ':' + n); }

  addr(o, x) { const es = this.model === 'java' ? esize(o.elem) : this.model === 'v8' ? 8 : nsize(o.elem || o.ta?.[0]), h = { java: 16, v8: 48, net: 24 }[this.model]; return `${hex(o.addr)} + ${{ java: '16 header', v8: '32 array object + 16 header', net: '24 header' }[this.model]} + ${x} × ${es} = ${hex(o.addr + h + x * es)}`; }
  /* expressions */
  find(n) { const sc = this.fr.scopes; for (let i = sc.length - 1; i >= 0; i--) { const v = sc[i].get(n); if (v) return v; } return null; }
  nn(v, line, what) { if (v.k === 'null') throw new JavaError('NullPointerException', `${what || 'This reference'} is null, so there is no object to look inside`, line); return v; }
  static_(n) { const own = this.statics[this.fr.cls?.name]?.[n]; if (own) return own; if (this.statics.Main?.[n]) return this.statics.Main[n]; for (const c in this.statics) if (this.statics[c][n]) return this.statics[c][n]; }
  lval(e) {
    if (e.k === 'name') {
      const v = this.find(e.name); if (v) return { get: () => { if (!v.v) throw new Unsupported(`${e.name} is used before it has a value`, e.line); return v.v; }, set: x => { const o = v.v; v.v = this.co(x, v.t); this.wr(e.name); return o; }, t: v.t, nm: e.name };
      const s = this.fr.self; if (s && e.name in s.o.f) return this.fld(s, e.name);
      const st = this.static_(e.name); if (st) return { get: () => st.v, set: x => { const o = st.v; st.v = this.co(x, st.t); this.wr(e.name); return o; }, t: st.t, nm: e.name };
      throw new Unsupported(`Cannot find a variable named ${e.name}`, e.line);
    }
    if (e.k === 'field') {
      if (e.o.k === 'name' && !this.find(e.o.name) && this.statics[e.o.name]?.[e.name]) { const st = this.statics[e.o.name][e.name]; return { get: () => st.v, set: x => { const o = st.v; st.v = this.co(x, st.t); return o; }, t: st.t, nm: e.src }; }
      const o = this.nn(this.ev(e.o), e.line, e.o.src); if (o.k !== 'ref' || !o.o.f || !(e.name in o.o.f)) throw new Unsupported(`No field ${e.name} here`, e.line); return this.fld(o, e.name, e.src);
    }
    if (e.k === 'index') {
      const a = this.nn(this.ev(e.o), e.line, e.o.src), i = this.ev(e.i); if (a.k !== 'ref' || a.o.kind !== 'arr') throw new Unsupported('Only arrays can use [ ]', e.line);
      const o = a.o, x = i.v; if (x < 0 || x >= o.d.length) throw new JavaError('ArrayIndexOutOfBoundsException', `Index ${x} is outside this array of length ${o.d.length}`, e.line);
      const m = this.addr(o, x);
      return { get: () => { this.tch(o, x); const v = o.d[x]; if (v.k !== 'ref' || !o.elem.dims) this.note(`Read ${e.src} → ${this.show(v)}.`, m); return v; }, peek: () => o.d[x], set: v => { const old = o.d[x]; o.d[x] = this.co(v, o.elem); this.tch(o, x, 1); this.mut(o); return old; }, t: o.elem, nm: e.src, m };
    }
    throw new Unsupported('This cannot be assigned', e.line);
  }
  fld(s, n, src) { const o = s.o, t = o.cls.fields.find(f => f.name === n).type; return { get: () => { this.tch(o, n); return o.f[n]; }, set: x => { const old = o.f[n]; o.f[n] = this.co(x, t); this.tch(o, n, 1); this.mut(o); return old; }, t, nm: src || n }; }
  chg(l, old, v) { if (v.k === 'ref' || v.k === 'null') this.note(`${l.nm} now ${v.k === 'null' ? 'holds null' : `points to ${hex(v.o.addr)}`}. Only ${this.model === 'java' ? 'a 4-byte' : 'an 8-byte'} reference changed.`, l.m); else this.note(old && old.k === v.k ? `${l.nm}: ${this.show(old)} → ${this.show(v)}.` : `${l.nm} = ${this.show(v)}.`, l.m); }
  ev(e) {
    switch (e.k) {
      case 'lit': return e.v;
      case 'this': return this.fr.self || NULL;
      case 'name': return this.lval(e).get();
      case 'field': {
        if (e.name === 'length' && !(e.o.k === 'name' && !this.has(e.o.name))) { const a = this.nn(this.ev(e.o), e.line, e.o.src); if (a.k === 'ref' && a.o.kind === 'arr') return I(a.o.d.length); }
        if (e.o.k === 'name' && !this.has(e.o.name)) { const c = { 'Integer.MAX_VALUE': I(2147483647), 'Integer.MIN_VALUE': I(-2147483648), 'Long.MAX_VALUE': L(9223372036854775807n), 'Long.MIN_VALUE': L(-9223372036854775808n), 'Double.MAX_VALUE': D(Number.MAX_VALUE), 'Math.PI': D(Math.PI) }[e.o.name + '.' + e.name]; if (c) return c; }
        return this.lval(e).get();
      }
      case 'index': return this.lval(e).get();
      case 'arrlit': { const n0 = this.temps.length, d = []; for (const x of e.items) { const v = this.co(this.ev(x), { ...e.type, dims: e.type.dims - 1 }); d.push(v); this.temps.push(v); } this.temps.length = n0; return this.arr(d, { ...e.type, dims: e.type.dims - 1 }); }
      case 'newarr': { const sz = e.sizes.map(x => this.ev(x).v); const mk = (i, t) => { const n = sz[i], el = { ...t, dims: t.dims - 1 }; if (n < 0) throw new JavaError('NegativeArraySizeException', String(n), e.line); if (n > 200000) throw new Limit('memory'); const d = new Array(n).fill(this.dflt(el)); const r = this.arr(d, el, i > 0); if (i + 1 < sz.length) { this.temps.push(r); for (let j = 0; j < n; j++) r.o.d[j] = mk(i + 1, el); r.o.ver++; this.temps.pop(); } return r; }; return mk(0, e.type); }
      case 'new': return this.new_(e);
      case 'cond': { const c = this.ev(e.c); this.flushCmp(); return this.ev(c.v ? e.a : e.b); }
      case 'cast': { const v = this.ev(e.e), t = tn(e.type); if (v.k === 'ref' || v.k === 'null' || v.k === 'str') return v; if (t === 'int') { const n = v.k === 'long' ? Number(BigInt.asIntN(32, v.v)) : v.k === 'double' ? Math.max(-2147483648, Math.min(2147483647, Math.trunc(v.v) || 0)) : v.v; return I(n); } if (t === 'char') return V('char', Number(BigInt.asUintN(16, toL(v)))); if (t === 'long') return L(toL(v)); if (t === 'double') return D(toD(v)); return v; }
      case 'lambda': return { k: 'fn', ps: e.ps, body: e.body, fr: this.fr, scopes: [...this.fr.scopes] };
      case 'mref': return { k: 'fn', js: (...a) => e.name === 'compare' ? I(this.cmp(a[0], a[1])) : e.name === 'sum' ? this.arith('+', a[0], a[1]) : e.name === 'max' || e.name === 'min' ? this.call({ k: 'call', o: { k: 'name', name: 'Math' }, name: e.name, vals: a, line: e.line }) : e.name === 'new' ? this.make({ name: e.cls, args: [], dims: 0 }, [], e.line) : a[0].k === 'str' || a[0].k === 'ref' ? this.lib(a[0], e.name, a.slice(1), e) : I(this.cmp(a[0], a[1])) };
      case 'un': { const v = this.ev(e.e); if (e.op === '!') return B(!v.v); if (e.op === '-') return neg(v.k === 'char' ? I(v.v) : v); if (e.op === '~') return v.k === 'long' ? L(~v.v) : I(~v.v); return v; }
      case 'pre': case 'post': { const l = this.lval(e.e), old = l.peek ? l.peek() : l.get(); const nw = this.co(this.arith(e.op[0], old, I(1)), l.t, true); l.set(nw); this.chg(l, old, nw); return e.k === 'pre' ? nw : old; }
      case 'assign': {
        const l = this.lval(e.l), n = this.temps.length; let v;
        if (e.op === '=') { v = this.co(this.ev(e.r), l.t); const o = l.set(v); this.chg(l, o, v); return v; }
        const old = l.peek ? l.peek() : l.get(); v = this.ev(e.r); this.temps.length = n; const op = e.op.slice(0, -1);
        v = op === '+' && (old.k === 'str') ? S(this.str(old) + this.str(v)) : this.co(this.arith(op, old, v, e.line), l.t, true); l.set(v); this.chg(l, old, v); return v;
      }
      case 'bin': return this.bin(e);
      case 'call': return this.call(e);
    }
    throw new Unsupported('Cannot run this expression', e.line);
  }
  flushCmp() { if (this.cmps.length) { this.note(this.cmps.join('. ') + '.'); this.cmps = []; } }
  has(n) { return !!this.find(n) || (this.fr.self && n in this.fr.self.o.f) || !!this.static_(n); }
  bin(e) {
    if (e.op === '&&' || e.op === '||') { const a = this.ev(e.l); if (e.op === '&&' ? !a.v : a.v) { if (this.trace && !this.quiet) { if (!this.cmps.length) this.cmps.push(`${e.l.src} is ${a.v}`); this.cmps.push(`The right side of ${e.op} was never checked`); } return B(a.v); } return B(this.ev(e.r).v); }
    const a = this.ev(e.l), keep = a.k === 'ref'; if (keep) this.temps.push(a); const b = this.ev(e.r); if (keep) this.temps.pop();
    if (CMP.has(e.op)) {
      let r;
      if (e.op === '==' || e.op === '!=') { const q = this.eqRef(a, b); r = e.op === '==' ? q : !q; if (a.k === 'str' && b.k === 'str') this.note('Careful: == on Strings compares addresses in real Java. Use .equals() to compare the text.'); }
      else { if (!isNum(a) || !isNum(b)) throw new Unsupported(`Cannot compare these with ${e.op}`, e.line); const x = a.v, y = b.v; r = e.op === '<' ? x < y : e.op === '>' ? x > y : e.op === '<=' ? x <= y : x >= y; }
      if (this.trace && !this.quiet) { const vs = `${this.show(a)} ${e.op} ${this.show(b)}`; this.cmps.push(e.src === vs ? `${vs} is ${r}` : `${e.src} means ${vs}, which is ${r}`); }
      return B(r);
    }
    if (e.op === '+' && (a.k === 'str' || b.k === 'str')) return S(this.str(a) + this.str(b));
    if (a.k === 'boolean') return B(e.op === '&' ? a.v && b.v : e.op === '|' ? a.v || b.v : a.v !== b.v);
    return this.arith(e.op, a, b, e.line);
  }
  arith(op, a, b, line) {
    if (!isNum(a) || !isNum(b)) { if (a.k === 'null' || b.k === 'null') throw new JavaError('NullPointerException', 'null cannot be used as a number', line); throw new Unsupported(`Cannot use ${op} on these values`, line); }
    if (op === '<<' || op === '>>' || op === '>>>') { const s = Number(b.v); if (a.k === 'long') { const n = BigInt(s & 63); return L(op === '<<' ? a.v << n : op === '>>' ? a.v >> n : BigInt.asUintN(64, a.v) >> n); } return I(op === '<<' ? a.v << s : op === '>>' ? a.v >> s : a.v >>> s); }
    if (a.k === 'double' || b.k === 'double') { const x = toD(a), y = toD(b); return D(op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y); }
    const lg = a.k === 'long' || b.k === 'long', z = lg ? toL(b) === 0n : b.v === 0;
    if ((op === '/' || op === '%') && z) throw new JavaError('ArithmeticException', 'Division by zero', line);
    if (lg) { const x = toL(a), y = toL(b); return L({ '+': () => x + y, '-': () => x - y, '*': () => x * y, '/': () => x / y, '%': () => x % y, '&': () => x & y, '|': () => x | y, '^': () => x ^ y }[op]()); }
    const x = a.v, y = b.v;
    switch (op) { case '+': case '-': { const r = op === '+' ? x + y : x - y; if (r > 2147483647 || r < -2147483648) this.note(`int overflow: the real answer ${r} does not fit in 32 bits, so it wraps around.`); return I(r); } case '*': { if (Math.abs(x * y) > 2147483647) this.note('int overflow: the product does not fit in 32 bits, so it wraps around.'); return I(Math.imul(x, y)); } case '/': return I(Math.trunc(x / y)); case '%': return I(x % y); case '&': return I(x & y); case '|': return I(x | y); case '^': return I(x ^ y); }
  }
  dflt(t) { if (t.dims) return NULL; switch (t.name) { case 'int': case 'byte': case 'short': return I(0); case 'long': return L(0n); case 'double': case 'float': return D(0); case 'boolean': return B(false); case 'char': return V('char', 0); } return NULL; }
  /* an empty collection learns its element types from the place it is stored in */
  adopt(v, t) { const o = v.o; if (this.model === 'java' || !t || !o.d && !o.m || o.kind === 'arr' || o.addr === 0) return v; if (!o.ta?.length && t.args?.length) { o.ta = t.args; if (this.model === 'net') { if (t.name === 'Queue') { o.title = 'Queue'; o.isQ = 1; } o.title = o.title.replace(/<.*/, '') + '<' + t.args.map(a => this.tname(a)).join(', ') + '>'; } this.mut(o); } return v; }
  co(v, t, force) {
    if (v && v.k === 'ref' && t) return this.adopt(v, t);
    if (!v || !t) return v; if (v.k === 'void') throw new Unsupported('This method returns nothing, so its result cannot be used');
    const n = tn(t); if (!isNum(v)) { if (v.k === 'null' && ESIZE[t.name] && !t.dims) throw new JavaError('NullPointerException', `null cannot be unboxed into ${t.name}`); if ((v.k === 'boolean' && ['int', 'long', 'double', 'char', 'String'].includes(n)) || (v.k === 'str' && ['int', 'long', 'double', 'char', 'boolean'].includes(n))) throw new Unsupported(`Types do not match: expected ${typeStr(t)}`); return v; }
    if (n === 'String' || n === 'boolean') throw new Unsupported(`Types do not match: expected ${typeStr(t)}`);
    if (n === v.k) return v;
    if (n === 'int') { if (v.k === 'char') return I(v.v); if (force) return I(v.k === 'long' ? Number(BigInt.asIntN(32, v.v)) : Math.trunc(v.v)); throw new Unsupported(`A ${v.k} does not fit in an int without a cast. Write (int)`); }
    if (n === 'long') { if (v.k === 'double' && !force) throw new Unsupported('A double needs a (long) cast'); return L(toL(v)); } if (n === 'double') return D(toD(v)); if (n === 'char') return V('char', Number(v.v) & 65535);
    return v;
  }
  arr(d, elem, silent) {
    const el = this.tname(elem), title = this.model === 'v8' ? `Array(${d.length})` : el.replace(/(\[\])*$/, m => `[${d.length}]` + m), r = this.alloc({ kind: 'arr', d, elem, title });
    if (!silent) { const n = d.length, e = this.model === 'java' ? esize(elem) : this.model === 'v8' ? 8 : nsize(elem), h = { java: 16, v8: 48, net: 24 }[this.model], t = h + n * e; this.note(`Heap: ${title} takes ${r.o.size} bytes${this.model === 'v8' ? ': the array object, and the block that holds its items' : ' in one continuous block'}.`, `${{ java: '16 header', v8: '32 array object + 16 header', net: '24 header' }[this.model]} + ${n} × ${e} = ${t}${r.o.size !== t ? `, ${this.model === 'v8' ? 'and no block while empty' : 'padded'}: ${r.o.size}` : ''}`); } return r;
  }
  tname(t) { return this.model === 'java' || !root.DSA.typeName ? typeStr(t) : root.DSA.typeName(t, this.model === 'net' ? 'cs' : this.o.lang || 'js'); }
  new_(e) { const n = this.temps.length, a = e.args.map(x => { const v = this.ev(x); this.temps.push(v); return v; }); const r = this.make(e.type, a, e.line, e); this.temps.length = n; return r; }
  make(type, a, line) {
    const c = this.classes[type.name];
    if (c) {
      const f = {}; for (const x of c.fields) if (!x.isStatic) f[x.name] = this.dflt(x.type);
      const r = this.alloc({ kind: 'obj', cls: c, f, title: c.name }); this.note(`Heap: a new ${c.name} object, ${r.o.size} bytes at ${hex(r.o.addr)}.`, { java: '12 header + fields, rounded up to 8', v8: '24 header + 8 for each field', net: '16 header + fields, rounded up to 8' }[this.model]);
      this.temps.push(r);
      if (c.fields.some(x => !x.isStatic && x.init)) { const fr = { name: 'init', cls: c, scopes: [new Map()], self: r, line }; this.stack.push(fr); this.quiet++; for (const x of c.fields) if (!x.isStatic && x.init) { r.o.f[x.name] = this.co(this.ev(x.init), x.type); this.mut(r.o); } this.quiet--; this.stack.pop(); }
      const k = c.ctors.find(k => k.params.length === a.length); if (k) this.invoke(k, a, r, line); else if (a.length || c.ctors.length) throw new Unsupported(`${c.name} has no constructor with ${a.length} arguments`, line);
      this.temps.pop(); return r;
    }
    const kind = COLL[type.name]; if (!kind) { if (type.name === 'Solution') throw new Unsupported('There is no class Solution in this code', line); if (type.name === 'Object') return this.alloc({ kind: 'obj', cls: { name: 'Object', fields: [], methods: [] }, f: {}, title: 'Object' }); if (type.name === 'String') return a[0]?.k === 'ref' ? S(this.chars(a[0].o)) : a[0] || S(''); throw new Unsupported(`${type.name} is not supported yet`, line); }
    const jn = type.name, title = NAMES[this.model][type.name] || type.name, src = a[0]?.k === 'ref' ? a[0] : null, java = this.model === 'java'; let o;
    if (kind === 'sb') o = { kind, s: a[0]?.k === 'str' ? a[0].v : '', title };
    else if (kind === 'map' || kind === 'set') { o = { kind, title, m: new JMap(this, jn.startsWith('Linked') ? 'linked' : jn.startsWith('Tree') || jn.startsWith('Sorted') ? 'tree' : 'hash', a[0]?.k === 'fn' ? a[0] : null) }; }
    else o = { kind, title, d: [], cap: !java ? (kind === 'linked' && this.model === 'net' ? null : 0) : kind === 'deque' ? 17 : kind === 'pq' ? 11 : kind === 'linked' ? null : kind === 'stack' ? 10 : 0 };
    o.ta = type.args; if (kind === 'pq') { o.cmp = a.find(x => x.k === 'fn'); }
    const r = this.alloc(o); this.note(`Heap: a new empty ${title} at ${hex(o.addr)}.`);
    if (src) { this.quiet++; if (kind === 'map') src.o.m.each(e => o.m.put(e.k, e.v)); else for (const x of this.iter(src, line)) { if (kind === 'set') o.m.put(x, B(true)); else if (kind === 'pq') this.pqAdd(o, x); else { o.d.push(x); this.grow(o); } this.tick(); } this.quiet--; this.mut(o); }
    return r;
  }
  grow(o) {
    if (this.model !== 'java') { if (o.cap == null || o.d.length <= o.cap) return; const old = o.cap; o.cap = this.model === 'v8' ? v8cap(o.d.length) : old ? old * 2 : 4; while (o.cap < o.d.length) o.cap *= 2; if (old) { this.tick(o.d.length); this.note(`The block for the items is full: a bigger one (${old} → ${o.cap} slots) is allocated and ${o.d.length - 1} items are copied. That is the rare O(n) add.`); } else this.note(`First add: a block with ${o.cap} slots is created for the items.`); return; }
    if (o.cap == null || o.d.length <= o.cap - (o.kind === 'deque' ? 1 : 0)) return; const old = o.cap; o.cap = o.kind === 'list' ? (old === 0 ? 10 : old + (old >> 1)) : old * 2 + (o.kind === 'stack' ? 0 : 2); while (o.cap < o.d.length) o.cap *= 2; if (old) { this.tick(o.d.length); this.note(`Backing array is full: a bigger one (${old} → ${o.cap} slots) is allocated and ${o.d.length - 1} items are copied. That is the rare O(n) add.`); } else this.note(`First add: a backing array with ${o.cap} slots is created.`); }
  chars(o) { return o.d.map(c => String.fromCharCode(c.v)).join(''); }
  iter(v, line) { const o = v.o; if (!o) throw new Unsupported('Cannot loop over this', line); if (o.d) return [...o.d]; if (o.m) { const r = []; o.m.each(e => r.push(e.k)); return r; } throw new Unsupported(`Cannot loop over ${o.title}`, line); }
  fn(f, a) {
    if (f.js) return f.js(...a); this.tick();
    const fr = { ...f.fr, scopes: [...f.scopes, new Map(f.ps.map((p, i) => [p, { n: p, t: null, v: a[i] }]))] };
    this.stack.push(fr); this.quiet++; let r;
    try { if (f.body.k === 'block') { const x = this.exec(f.body); r = x && x.ret ? x.ret : VOID; } else r = this.ev(f.body); } finally { this.quiet--; this.stack.pop(); } return r;
  }
  /* comparing, hashing, printing */
  eqRef(a, b) { if (a.k === 'null' || b.k === 'null') return a.k === b.k; if (a.k === 'ref' || b.k === 'ref') return a.o === b.o; if (a.k === 'str') return a.v === b.v; if (a.k === 'boolean') return a.v === b.v; return a.v == b.v; }
  same(a, b) { if (a.k === 'null' || b.k === 'null') return a.k === b.k; if (a.k === 'ref' && b.k === 'ref') { if (a.o === b.o) return true; const x = a.o, y = b.o; if (x.kind === 'obj') { const m = x.cls.methods.find(m => m.name === 'equals'); if (m) { this.quiet++; const r = this.invoke(m, [b], a, 0); this.quiet--; return r.v; } return false; } if (['list', 'linked', 'stack'].includes(x.kind) && y.d && y.kind !== 'arr') return x.d.length === y.d.length && x.d.every((v, i) => this.same(v, y.d[i])); if (x.m && y.m) { if (x.m.n !== y.m.n) return false; let ok = true; x.m.each(e => { const f = y.m.get(e.k); if (!f || !this.same(f.v, e.v)) ok = false; }); return ok; } return false; } return a.k === b.k && a.v === b.v; }
  hash(v) { switch (v.k) { case 'null': return 0; case 'int': case 'char': return v.v | 0; case 'boolean': return v.v ? 1231 : 1237; case 'long': return Number(BigInt.asIntN(32, v.v ^ (BigInt.asUintN(64, v.v) >> 32n))); case 'double': { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, v.v); return b.getInt32(0) ^ b.getInt32(4); } case 'str': { let h = 0; for (let i = 0; i < v.v.length; i++) h = (Math.imul(31, h) + v.v.charCodeAt(i)) | 0; return h; } case 'ref': { const o = v.o; if (o.kind === 'obj') { const m = o.cls.methods.find(m => m.name === 'hashCode'); if (m) { this.quiet++; const r = this.invoke(m, [], v, 0); this.quiet--; return r.v; } } if (['list', 'linked', 'stack'].includes(o.kind)) return o.d.reduce((h, x) => (Math.imul(31, h) + this.hash(x)) | 0, 1); return o.addr; } } return 0; }
  cmp(a, b) { if (a.k === 'null' || b.k === 'null') throw new JavaError('NullPointerException', 'Cannot compare null'); if (a.k === 'str') return a.v === b.v ? 0 : a.v < b.v ? -1 : 1; if (a.k === 'ref') { const m = a.o.cls?.methods.find(m => m.name === 'compareTo'); if (!m) throw new JavaError('ClassCastException', `${a.o.title} cannot be compared. Give a comparator`); this.quiet++; const r = this.invoke(m, [b], a, 0); this.quiet--; return r.v; } return a.v < b.v ? -1 : a.v > b.v ? 1 : 0; }
  by(f) { return f && f.k === 'fn' ? (a, b) => this.fn(f, [a, b]).v : (a, b) => this.cmp(a, b); }
  str(v, d = 0) {
    switch (v.k) { case 'null': return 'null'; case 'str': return v.v; case 'char': return String.fromCharCode(v.v); case 'double': return dstr(v.v); case 'ent': return this.str(v.e.k) + '=' + this.str(v.e.v); case 'fn': return 'lambda'; case 'void': return 'void'; case 'ref': break; default: return String(v.v); }
    const o = v.o; if (d > 6) return '…';
    if (o.kind === 'sb') return o.s; if (o.kind === 'arr') return `${{ int: '[I', char: '[C' }[o.elem.name] || '[L' + o.elem.name}@${o.addr.toString(16)}`;
    if (o.kind === 'obj') { const m = o.cls.methods.find(m => m.name === 'toString'); if (m) { this.quiet++; const r = this.invoke(m, [], v, 0); this.quiet--; return r.v; } return `${o.cls.name}@${o.addr.toString(16)}`; }
    if (o.d) return '[' + o.d.map(x => this.str(x, d + 1)).join(', ') + ']'; const r = []; o.m.each(e => r.push(o.kind === 'set' ? this.str(e.k, d + 1) : this.str(e.k, d + 1) + '=' + this.str(e.v, d + 1))); return (o.kind === 'set' ? '[' : '{') + r.join(', ') + (o.kind === 'set' ? ']' : '}');
  }
  /* calls */
  call(e) {
    const n0 = this.temps.length, line = e.line; const getArgs = () => e.vals || e.args.map(x => { const v = this.ev(x); this.temps.push(v); return v; });
    const pick = (ms, a) => { const c = ms.filter(m => m.params.length === a.length); return c.length < 2 ? c[0] : c.find(m => m.params.every((p, i) => { const t = tn(p.type), k = a[i].k; return k === 'ref' ? !ESIZE[t] : k === 'str' ? t === 'String' : t === k; })) || c[0]; };
    try {
      if (!e.o) {
        const a = getArgs(), F = this.fr; let m = pick(F.cls.methods.filter(m => m.name === e.name), a), self = F.self;
        if (!m) for (const c of Object.values(this.classes)) { m = pick(c.methods.filter(x => x.name === e.name), a); if (m) { self = null; break; } }
        if (!m) throw new Unsupported(`Cannot find a method ${e.name} with ${a.length} argument${a.length === 1 ? '' : 's'}`, line);
        return this.invoke(m, a, m.isStatic ? null : self, line);
      }
      if (e.o.k === 'field' && e.o.src === 'System.out') { const a = getArgs(); const s = a.length ? a[0].k === 'ref' && a[0].o.kind === 'arr' && a[0].o.elem.name === 'char' ? this.chars(a[0].o) : this.str(a[0]) : ''; if (!this.quiet || !this.trace) this.out.push(s + (e.name === 'print' ? '' : '\n')); this.note(`Prints ${JSON.stringify(s)}.`); return VOID; }
      if (e.o.k === 'name' && !this.has(e.o.name)) {
        const c = this.classes[e.o.name]; if (c) { const a = getArgs(), m = pick(c.methods.filter(m => m.name === e.name), a); if (!m) throw new Unsupported(`${c.name} has no method ${e.name}`, line); return this.invoke(m, a, null, line); }
        return this.stat(e.o.name, e.name, getArgs(), line);
      }
      const o = this.nn(this.ev(e.o), line, e.o.src); this.temps.push(o); const a = getArgs();
      if (o.k === 'ref' && o.o.kind === 'obj') { const m = pick(o.o.cls.methods.filter(m => m.name === e.name), a); if (m) return this.invoke(m, a, o, line); }
      return this.lib(o, e.name, a, e);
    } finally { this.temps.length = n0; }
  }
  list(d, title = 'ArrayList') { return this.alloc({ kind: title === 'LinkedList' ? 'linked' : 'list', d, cap: title === 'LinkedList' ? null : d.length, title }); }
  stat(c, n, a, line) {
    const bad = () => { throw new Unsupported(/^[a-z]/.test(c) ? `Cannot find a variable named ${c}` : `${c}.${n} is not supported yet`, line); }; const x = a[0], y = a[1];
    if (c === 'Math') {
      if (n === 'max' || n === 'min') { const k = [x.k, y.k].includes('double') ? 'double' : [x.k, y.k].includes('long') ? 'long' : 'int', p = this.co(x, { name: k, dims: 0 }), q = this.co(y, { name: k, dims: 0 }), r = (n === 'max') === (p.v >= q.v) ? p : q; this.note(`Math.${n}(${this.show(p)}, ${this.show(q)}) = ${this.show(r)}.`); return r; }
      if (n === 'abs') return x.v < 0 ? neg(x) : x; if (n === 'floorMod') return I(((x.v % y.v) + y.v) % y.v); if (n === 'round') return L(BigInt(Math.round(toD(x)))); if (n === 'random') return D(((this.seed = ((this.seed || 7) * 48271) % 2147483647)) / 2147483647);
      if (['pow', 'sqrt', 'floor', 'ceil', 'log', 'log10', 'cbrt'].includes(n)) return D(Math[n](...a.map(toD))); return bad();
    }
    if (BOX[c] && c !== 'float') {
      const k = BOX[c]; if (n === 'compare') return I(this.cmp(x, y)); if (n === 'valueOf' || n.startsWith('parse')) { if (x.k !== 'str') return x; const v = Number(x.v); if (x.v.trim() === '' || isNaN(v)) throw new JavaError('NumberFormatException', `"${x.v}" is not a number`, line); return k === 'long' ? L(BigInt(x.v)) : k === 'double' ? D(v) : I(v); }
      if (n === 'toString') return S(this.str(x)); if (n === 'max' || n === 'min') return this.stat('Math', n, a, line); if (n === 'sum') return this.arith('+', x, y); if (n === 'hashCode') return I(this.hash(x));
      if (n === 'bitCount') { let b = k === 'long' ? BigInt.asUintN(64, x.v) : BigInt(x.v >>> 0), r = 0; while (b) { r += Number(b & 1n); b >>= 1n; } return I(r); } if (n === 'toBinaryString') return S((x.v >>> 0).toString(2));
      if (k === 'char') { const s = String.fromCharCode(x.v); if (n === 'isDigit') return B(/\d/.test(s)); if (n === 'isLetter' || n === 'isAlphabetic') return B(/\p{L}/u.test(s)); if (n === 'isLetterOrDigit') return B(/[\p{L}\d]/u.test(s)); if (n === 'isUpperCase') return B(/\p{Lu}/u.test(s)); if (n === 'isLowerCase') return B(/\p{Ll}/u.test(s)); if (n === 'isWhitespace') return B(/\s/.test(s)); if (n === 'toLowerCase') return V('char', s.toLowerCase().charCodeAt(0)); if (n === 'toUpperCase') return V('char', s.toUpperCase().charCodeAt(0)); if (n === 'getNumericValue') return I(isNaN(parseInt(s, 36)) ? -1 : parseInt(s, 36)); }
      return bad();
    }
    if (c === 'String') { if (n === 'valueOf' || n === 'copyValueOf') return S(x.k === 'ref' && x.o.kind === 'arr' ? this.chars(x.o) : this.str(x)); if (n === 'join') return S((y.k === 'ref' ? this.iter(y) : a.slice(1)).map(v => this.str(v)).join(x.v)); return bad(); }
    if (c === 'Objects') { if (n === 'equals') return B(this.same(x, y)); if (n === 'hash') return I(a.reduce((h, v) => (Math.imul(31, h) + this.hash(v)) | 0, 1)); return bad(); }
    if (c === 'List' || c === 'Set') { if (n === 'of') { if (c === 'List') return this.list(a); const r = this.make({ name: 'HashSet' }, []); a.forEach(v => r.o.m.put(v, B(true))); this.mut(r.o); return r; } return bad(); }
    if (c === 'Map' && n === 'of') { const r = this.make({ name: 'HashMap' }, []); for (let i = 0; i < a.length; i += 2) r.o.m.put(a[i], a[i + 1]); this.mut(r.o); return r; }
    if (c === 'Collections' && n === 'reverseOrder' || c === 'Comparator' && n === 'reverseOrder') return { k: 'fn', js: (p, q) => I(this.cmp(q, p)) }; if (c === 'Comparator' && n === 'naturalOrder') return { k: 'fn', js: (p, q) => I(this.cmp(p, q)) };
    if (c === 'Comparator' && n.startsWith('comparing')) return { k: 'fn', js: (p, q) => I(this.cmp(this.fn(x, [p]), this.fn(x, [q]))) };
    if (c === 'Arrays' || c === 'Collections') {
      if (n === 'asList') return this.list(x.k === 'ref' && x.o.kind === 'arr' && a.length === 1 ? [...x.o.d] : a); this.nn(x, line); const o = x.o;
      if (n === 'sort') { const rng = a.length >= 3 && a[1].k === 'int', lo = rng ? a[1].v : 0, hi = rng ? a[2].v : o.d.length, f = this.by(a.find(v => v.k === 'fn')); let cnt = 0; const s = o.d.slice(lo, hi).sort((p, q) => { cnt++; return f(p, q); }); o.d.splice(lo, hi - lo, ...s); const w = Math.max(cnt, hi - lo); this.tick(w); this.mut(o); for (let i = lo; i < hi && i < 40; i++) this.tch(o, i, 1); this.note(`Library sort: about n log n work. ${hi - lo} items, ${cnt} comparisons.`); return VOID; }
      if (n === 'fill') { const rng = a.length === 4, lo = rng ? a[1].v : 0, hi = rng ? a[2].v : o.d.length, v = a[a.length - 1]; for (let i = lo; i < hi; i++) { o.d[i] = this.co(v, o.elem); if (i < 40) this.tch(o, i, 1); } this.tick(hi - lo); this.mut(o); this.note(`Fills ${hi - lo} slots with ${this.show(v)}. That is O(n) work in one line.`); return VOID; }
      if (n === 'toString') return S('[' + o.d.map(v => this.str(v)).join(', ') + ']'); if (n === 'deepToString') { const f = v => v.k === 'ref' && v.o.kind === 'arr' ? '[' + v.o.d.map(f).join(', ') + ']' : this.str(v); return S(f(x)); }
      if (n === 'copyOf' || n === 'copyOfRange') { const lo = n === 'copyOf' ? 0 : a[1].v, hi = n === 'copyOf' ? a[1].v : a[2].v; const d = []; for (let i = lo; i < hi; i++) d.push(o.d[i] || this.dflt(o.elem)); this.tick(hi - lo); const r = this.arr(d, o.elem); this.note(`Copies ${hi - lo} items into the new block. That is O(n) work in one line.`); return r; }
      if (n === 'equals') { this.tick(o.d.length); return B(o.d.length === y.o.d.length && o.d.every((v, i) => this.same(v, y.o.d[i]))); }
      if (n === 'reverse') { o.d.reverse(); this.tick(o.d.length); this.mut(o); return VOID; } if (n === 'swap') { const i = a[1].v, j = a[2].v;[o.d[i], o.d[j]] = [o.d[j], o.d[i]]; this.tch(o, i, 1); this.tch(o, j, 1); this.mut(o); return VOID; }
      if (n === 'max' || n === 'min') { this.tick(o.d.length); const f = this.by(y); return this.iter(x).reduce((p, q) => (f(q, p) > 0) === (n === 'max') ? q : p); }
      if (n === 'emptyList') return this.list([]);
    }
    return bad();
  }
  pqAdd(o, v) { const f = this.by(o.cmp), D = this.model === 'net' ? 4 : 2; let i = o.d.length, s = 0; o.d.push(v); this.grow(o); while (i > 0) { const p = Math.floor((i - 1) / D); this.tick(); if (f(v, o.d[p]) >= 0) break; o.d[i] = o.d[p]; this.tch(o, i, 1); i = p; s++; } o.d[i] = v; this.tch(o, i, 1); return s; }
  pqPoll(o) { const f = this.by(o.cmp), D = this.model === 'net' ? 4 : 2, top = o.d[0], v = o.d.pop(), n = o.d.length; let s = 0; if (n) { let i = 0; while (D * i + 1 < n) { let c = D * i + 1; for (let q = c + 1; q < Math.min(n, D * i + 1 + D); q++) if (f(o.d[c], o.d[q]) > 0) c = q; this.tick(); if (f(v, o.d[c]) <= 0) break; o.d[i] = o.d[c]; this.tch(o, i, 1); i = c; s++; } o.d[i] = v; this.tch(o, i, 1); } return [top, s]; }
  lib(r, n, a, e) {
    const line = e.line, x = a[0], y = a[1], bad = () => { throw new Unsupported(`.${n}() is not supported on ${r.k === 'str' ? 'String' : r.o?.title || r.k} yet`, line); };
    if (n === 'equals') { const q = this.same(r, x); if (this.trace && !this.quiet) this.cmps.push(`${e.src} is ${q}`); return B(q); }
    if (r.k === 'ent') { if (n === 'getKey') return r.e.k; if (n === 'getValue') return r.e.v; if (n === 'setValue') { const o = r.e.v; r.e.v = x; if (r.o2) r.o2.ver++; return o; } return bad(); }
    if (r.k === 'fn') { if (n === 'reversed') return { k: 'fn', js: (p, q) => this.fn(r, [q, p]) }; return this.fn(r, a); }
    if (isNum(r) || r.k === 'boolean') { if (n === 'compareTo') return I(this.cmp(r, x)); if (n === 'hashCode') return I(this.hash(r)); if (n === 'toString') return S(this.str(r)); if (n === 'intValue') return I(Number(r.v)); if (n.endsWith('Value')) return r; return bad(); }
    if (r.k === 'str') {
      const s = r.v; switch (n) {
        case 'length': return I(s.length); case 'isEmpty': return B(!s); case 'charAt': if (x.v < 0 || x.v >= s.length) throw new JavaError('StringIndexOutOfBoundsException', `Index ${x.v} is outside this String of length ${s.length}`, line); this.note(`${e.src} → '${s[x.v]}'.`); return V('char', s.charCodeAt(x.v));
        case 'substring': { const b = x.v, t = y ? y.v : s.length; if (b < 0 || t > s.length || b > t) throw new JavaError('StringIndexOutOfBoundsException', `begin ${b}, end ${t}, length ${s.length}`, line); this.tick(t - b); this.note(`substring copies ${t - b} characters into a new String.`); return S(s.slice(b, t)); }
        case 'indexOf': this.tick(s.length); return I(s.indexOf(x.k === 'str' ? x.v : String.fromCharCode(x.v), y ? y.v : 0)); case 'lastIndexOf': return I(s.lastIndexOf(this.str(x))); case 'contains': this.tick(s.length); return B(s.includes(this.str(x)));
        case 'startsWith': return B(s.startsWith(x.v, y ? y.v : 0)); case 'endsWith': return B(s.endsWith(x.v)); case 'toCharArray': this.tick(s.length); return this.arr([...s].map(c => V('char', c.charCodeAt(0))), { name: 'char', args: [], dims: 0 });
        case 'split': { let p = s.split(x.v.length > 1 || /[\\[.|*+?^$(){}]/.test(x.v) ? new RegExp(x.v) : x.v); while (p.length > 1 && p[p.length - 1] === '') p.pop(); return this.arr(p.map(S), { name: 'String', args: [], dims: 0 }); }
        case 'trim': case 'strip': return S(s.trim()); case 'toLowerCase': return S(s.toLowerCase()); case 'toUpperCase': return S(s.toUpperCase()); case 'compareTo': { const t = x.v, m = Math.min(s.length, t.length); for (let i = 0; i < m; i++) if (s[i] !== t[i]) return I(s.charCodeAt(i) - t.charCodeAt(i)); return I(s.length - t.length); }
        case 'hashCode': return I(this.hash(r)); case 'toString': return r; case 'replace': this.tick(s.length); return S(s.split(this.str(x)).join(this.str(y))); case 'repeat': return S(s.repeat(x.v)); case 'concat': return S(s + x.v); case 'equalsIgnoreCase': return B(s.toLowerCase() === x.v.toLowerCase());
      } return bad();
    }
    if (r.k !== 'ref') return bad(); const o = r.o;
    if (n === 'toString') return S(this.str(r)); if (n === 'hashCode') return I(this.hash(r));
    if (o.kind === 'arr') { if (n === 'clone') { this.tick(o.d.length); return this.arr([...o.d], o.elem); } return bad(); }
    if (o.kind === 'sb') { const R0 = s => { if (this.model === 'v8' && s.length > o.s.length) { o.parts = (o.parts || 0) + 1; if (o.parts > (o.cap || 0)) o.cap = v8cap(o.parts); } o.s = s; this.mut(o); return r; }; switch (n) { case 'append': this.note(`Appends ${JSON.stringify(this.str(x))} ${this.model === 'v8' ? 'to the array of pieces. They are joined once, at the end.' : 'to the same buffer. No new String is made.'}`); return R0(o.s + this.str(x)); case 'length': return I(o.s.length); case 'charAt': return V('char', o.s.charCodeAt(x.v)); case 'reverse': this.tick(o.s.length); return R0([...o.s].reverse().join('')); case 'insert': this.tick(o.s.length); return R0(o.s.slice(0, x.v) + this.str(y) + o.s.slice(x.v)); case 'deleteCharAt': return R0(o.s.slice(0, x.v) + o.s.slice(x.v + 1)); case 'delete': return R0(o.s.slice(0, x.v) + o.s.slice(y.v)); case 'setLength': R0(o.s.slice(0, x.v)); return VOID; case 'setCharAt': R0(o.s.slice(0, x.v) + String.fromCharCode(y.v) + o.s.slice(x.v + 1)); return VOID; case 'isEmpty': return B(!o.s); } return bad(); }
    const size = o.d ? o.d.length : o.m.n;
    if (n === 'size') return I(size); if (n === 'isEmpty') return B(size === 0); if (n === 'clear') { if (o.d) o.d = []; else { o.m.reset(); } this.mut(o); return VOID; }
    if (n === 'forEach') { if (o.kind === 'map') o.m.each(e => this.fn(x, [e.k, e.v])); else this.iter(r).forEach(v => this.fn(x, [v])); return VOID; }
    if (n === 'iterator' || n === 'stream') return bad();
    if (o.kind === 'map' || o.kind === 'set') return this.maps(r, o, n, a, bad);
    const d = o.d, rm = (i, why) => { if (!d.length) { if (why) throw new JavaError(o.kind === 'stack' ? 'EmptyStackException' : 'NoSuchElementException', `The ${o.title} is empty`, line); return NULL; } const v = i < 0 ? d.pop() : d.shift(); this.mut(o); this.note(`Removes ${this.show(v)} from the ${i < 0 ? (o.kind === 'stack' ? 'top' : 'back') : 'front'}. O(1).`); return v; };
    const pk = (i, why) => { if (!d.length) { if (why) throw new JavaError(o.kind === 'stack' ? 'EmptyStackException' : 'NoSuchElementException', `The ${o.title} is empty`, line); return NULL; } const j = i < 0 ? d.length - 1 : 0; this.tch(o, j); this.note(`Looks at ${this.show(d[j])} without removing it. O(1).`); return d[j]; };
    const back = v => { if (v.k === 'ref') this.adopt(v, o.ta?.[0]); d.push(v); this.grow(o); this.tch(o, d.length - 1, 1); this.mut(o); this.note(`Adds ${this.show(v)} at the ${o.kind === 'stack' ? 'top' : 'end'}. O(1).`); return B(true); }, front = v => { d.unshift(v); this.grow(o); this.tch(o, 0, 1); this.mut(o); this.note(`Adds ${this.show(v)} at the front. O(1).`); return B(true); };
    if (o.kind === 'pq') { switch (n) { case 'add': case 'offer': { const s = this.pqAdd(o, x); this.mut(o); this.note(`Heap insert: ${this.show(x)} starts at the end and moves up ${s} level${s === 1 ? '' : 's'}. At most log n.`); return B(true); } case 'poll': case 'remove': { if (x) { const i = d.findIndex(v => this.same(v, x)); this.tick(d.length); if (i < 0) return B(false); const rest = d.filter((_, j) => j !== i); o.d = []; rest.forEach(v => this.pqAdd(o, v)); this.mut(o); return B(true); } if (!d.length) return rm(0, n === 'remove'); const [v, s] = this.pqPoll(o); this.mut(o); this.note(`Takes the root ${this.show(v)}. The last item moves to the root and sinks ${s} level${s === 1 ? '' : 's'}. At most log n.`); return v; } case 'peek': return pk(0); case 'contains': this.tick(size); return B(d.some(v => this.same(v, x))); case 'addAll': this.iter(x).forEach(v => this.pqAdd(o, v)); this.mut(o); return B(true); } return bad(); }
    const bound = i => { if (i < 0 || i >= d.length) throw new JavaError('IndexOutOfBoundsException', `Index ${i} out of bounds for length ${d.length}`, line); };
    const isStack = o.kind === 'stack';
    switch (n) {
      case 'push': if (isStack) { back(x); return x; } front(x); return VOID; case 'pop': return isStack ? rm(-1, 1) : rm(0, 1); case 'peek': return isStack ? pk(-1, 1) : pk(0);
      case 'offer': case 'offerLast': return back(x); case 'addLast': back(x); return VOID; case 'offerFirst': return front(x); case 'addFirst': front(x); if (o.kind === 'list') this.tick(size); return VOID;
      case 'poll': case 'pollFirst': return rm(0); case 'pollLast': return rm(-1); case 'removeLast': return rm(-1, 1); case 'removeFirst': case 'element': if (o.kind === 'list') this.tick(size); return n === 'element' ? pk(0, 1) : rm(0, 1);
      case 'peekFirst': return pk(0); case 'getFirst': case 'firstElement': return pk(0, 1); case 'peekLast': return pk(-1); case 'getLast': case 'lastElement': return pk(-1, 1); case 'empty': return B(!size);
      case 'add': if (a.length === 2) { if (x.v < 0 || x.v > d.length) bound(x.v); d.splice(x.v, 0, y); this.grow(o); this.tick(d.length - x.v); this.tch(o, x.v, 1); this.mut(o); this.note(`Inserts at index ${x.v}: ${d.length - 1 - x.v} items shift right. O(n).`); return VOID; } return back(x);
      case 'get': bound(x.v); this.tch(o, x.v); if (o.kind === 'linked') this.tick(Math.min(x.v, size - x.v)); this.note(`Reads index ${x.v} → ${this.show(d[x.v])}.`); return d[x.v];
      case 'set': { bound(x.v); const old = d[x.v]; d[x.v] = y; this.tch(o, x.v, 1); this.mut(o); this.note(`Index ${x.v}: ${this.show(old)} → ${this.show(y)}.`); return old; }
      case 'remove': { if (!a.length) return isStack ? bad() : rm(0, 1); if (x.k === 'int' && o.kind !== 'deque' && (e.args?.[0]?.k !== 'cast' || e.args[0].type.name === 'int') && !(e.args?.[0]?.k === 'call' && e.args[0].name === 'valueOf')) { bound(x.v); const v = d.splice(x.v, 1)[0]; this.tick(d.length - x.v); this.mut(o); this.note(d.length - x.v ? `Removes index ${x.v}: ${d.length - x.v} items shift left. O(n).` : `Removes the last item ${this.show(v)}. Nothing shifts, so O(1).`); return v; } const i = d.findIndex(v => this.same(v, x)); this.tick(d.length); if (i >= 0) { d.splice(i, 1); this.mut(o); } return B(i >= 0); }
      case 'contains': case 'indexOf': { const i = d.findIndex(v => this.same(v, x)), w = i < 0 ? d.length : i + 1; this.tick(w); this.note(`Checks items one by one: ${w} looked at. O(n).`); return n === 'contains' ? B(i >= 0) : I(i); }
      case 'addAll': { const it = this.iter(x); it.forEach(v => { d.push(v); this.grow(o); this.tick(); }); this.mut(o); return B(it.length > 0); }
      case 'sort': return this.stat('Collections', 'sort', [r, ...a], line); case 'reversed': return this.list([...d].reverse());
      case 'subList': return this.list(d.slice(x.v, y.v)); case 'toArray': { const el = x ? x.o.elem : { name: 'Object', args: [], dims: 0 }; this.tick(size); return this.arr([...d], el); }
      case 'removeIf': { const k = d.filter(v => !this.fn(x, [v]).v), c = k.length !== d.length; o.d = k; this.mut(o); return B(c); }
    }
    return bad();
  }
  maps(r, o, n, a, bad) {
    const m = o.m, x = a[0], y = a[1]; const jv = this.model === 'java', kx = x && (x.k === 'int' || x.k === 'char'), hx = () => x.k === 'char' && this.model === 'net' ? x.v | (x.v << 16) : x.v; const where = () => m.type !== 'tree' && !jv ? (this.model === 'v8' ? 'the hash table' : kx && m.mcap ? `bucket ${(hx() >>> 0) % m.mcap} of ${m.mcap}` : 'the hash table') : m.type === 'hash' || m.type === 'linked' ? `bucket ${m.idx(this.spread(x))} of ${m.cap}` : `about log₂(${Math.max(1, m.n)}) steps down the tree`;
    const math = () => m.type === 'tree' ? undefined : this.model === 'v8' ? 'V8 keeps entries in the order they were added. The hash only finds the right chain.' : this.model === 'net' ? (kx && m.mcap ? `hash(${this.show(x)}) = ${hx()}${hx() < 0 ? `, read as ${hx() >>> 0}` : ''}, then ${hx() >>> 0} % ${m.mcap} = ${(hx() >>> 0) % m.mcap}` : x.k === 'str' ? '.NET hashes text differently on every run, so the bucket number is not fixed.' : undefined) : `hash(${this.show(x)}) = ${this.hash(x)}, then hash & (${m.cap} − 1) = ${m.idx(this.spread(x))}`;
    const put = (k, v) => { if (v.k === 'ref') this.adopt(v, o.ta?.[1]); const had = m.get(k), cap = jv ? m.cap : m.mcap; const old = m.put(k, v); this.tch(o, this.str(k), 1); this.mut(o); if (this.trace && !this.quiet) { this.note(`${had ? 'Updates' : 'Stores'} ${o.kind === 'set' ? this.show(k) : `${this.show(k)} → ${this.show(v)}`} in ${where()}. ${m.type === 'tree' ? 'O(log n).' : 'O(1) on average.'}`, math()); const nc = jv ? m.cap : m.mcap; if (nc !== cap) this.note(!cap ? `First entry: a table with ${nc} slots is created.` : `${jv ? 'More than 75% full' : 'The table is full'}, so it grows (${cap} → ${nc}) and every entry is placed again.`); } return old; };
    if (m.type === 'tree') this.tick(Math.ceil(Math.log2(m.n + 1)));
    const look = () => { const g = m.get(x); this.tch(o, this.str(x)); this.note(`Looks for ${this.show(x)} in ${where()}: ${g ? 'found' : 'not there'}.`, math()); return g; };
    if (o.kind === 'set') switch (n) {
      case 'add': { if (m.get(x)) { look(); return B(false); } put(x, B(true)); return B(true); } case 'contains': return B(!!look()); case 'remove': { const g = m.del(x); this.mut(o); this.note(`Removes ${this.show(x)} from the set. O(1) on average.`); return B(!!g); }
      case 'addAll': { let c = false; this.iter(x).forEach(v => { if (!m.get(v)) c = true; m.put(v, B(true)); this.tick(); }); this.mut(o); return B(c); }
      case 'first': case 'last': case 'pollFirst': case 'pollLast': { const k = this.iter(r); if (!k.length) return NULL; const v = k[/irst/.test(n) ? 0 : k.length - 1]; if (/^poll/.test(n)) { m.del(v); this.mut(o); } return v; }
      case 'ceiling': case 'floor': case 'higher': case 'lower': return this.near(m, n, x)?.k || NULL; case 'toArray': return this.arr(this.iter(r), { name: 'Object', args: [], dims: 0 });
    }
    else switch (n) {
      case 'put': { const old = put(x, y); return old || NULL; } case 'get': { const g = look(); return g ? g.v : NULL; } case 'containsKey': return B(!!look()); case 'getOrDefault': { const g = look(); if (!g) this.note(`Falls back to the default ${this.show(y)}.`); return g ? g.v : y; }
      case 'containsValue': { let f = false; m.each(e => { this.tick(); if (this.same(e.v, x)) f = true; }); return B(f); }
      case 'remove': { const g = m.del(x); this.mut(o); this.note(`Removes key ${this.show(x)}. O(1) on average.`); return g ? g.v : NULL; }
      case 'putIfAbsent': { const g = m.get(x); if (g) return g.v; put(x, y); return NULL; }
      case 'computeIfAbsent': { const g = look(); if (g) return g.v; const v = this.fn(y, [x]); put(x, v); return v; }
      case 'computeIfPresent': case 'compute': { const g = m.get(x); if (!g && n !== 'compute') return NULL; const v = this.fn(y, [x, g ? g.v : NULL]); if (v.k === 'null') { m.del(x); this.mut(o); } else put(x, v); return v; }
      case 'merge': { const g = m.get(x), v = g ? this.fn(a[2], [g.v, y]) : y; put(x, v); return v; }
      case 'keySet': case 'values': { const k = []; m.each(e => k.push(n === 'values' ? e.v : e.k)); if (n === 'values') return this.view(k); const s = this.view(k); return s; }
      case 'entrySet': { const k = []; m.each(e => k.push({ k: 'ent', e, o2: o })); return this.view(k); }
      case 'firstKey': case 'lastKey': case 'firstEntry': case 'lastEntry': case 'pollFirstEntry': case 'pollLastEntry': { const k = []; m.each(e => k.push(e)); const e = k[/irst/.test(n) ? 0 : k.length - 1]; if (!e) return NULL; if (/^poll/.test(n)) { m.del(e.k); this.mut(o); } return /Key$/.test(n) ? e.k : { k: 'ent', e }; }
      case 'ceilingKey': case 'floorKey': case 'higherKey': case 'lowerKey': return this.near(m, n.slice(0, -3), x)?.k || NULL; case 'ceilingEntry': case 'floorEntry': case 'higherEntry': case 'lowerEntry': { const e = this.near(m, n.slice(0, -5), x); return e ? { k: 'ent', e } : NULL; }
      case 'putAll': x.o.m.each(e => m.put(e.k, e.v)); this.mut(o); return VOID;
    }
    return bad();
  }
  /* key/value views do not copy data in Java, so they are not counted as heap */
  view(d) { return R({ id: ++this.oid, kind: 'list', d, cap: d.length, title: 'view', addr: 0, size: 0, ver: 0 }); }
  near(m, n, x) { const k = []; m.each(e => k.push(e)); const c = e => this.cmp(e.k, x); return n === 'ceiling' ? k.find(e => c(e) >= 0) : n === 'higher' ? k.find(e => c(e) > 0) : k.reverse().find(e => n === 'floor' ? c(e) <= 0 : c(e) < 0); }
  spread(k) { const h = this.hash(k); return h ^ (h >>> 16); }
}

class JMap {
  constructor(vm, type, cmp) { this.vm = vm; this.type = type; this.by = vm.by(cmp); this.reset(); }
  reset() { this.slots = []; this.free = []; this.mcap = this.vm.model === 'v8' ? 4 : 0; this.table = null; this.cap = this.cap || 16; if (this.table === null) this.b = Array.from({ length: this.cap }, () => []); this.n = 0; this.list = []; }
  idx(h) { return h & (this.cap - 1); }
  tpos(k) { let lo = 0, hi = this.list.length; while (lo < hi) { const m = (lo + hi) >> 1, c = this.by(this.list[m].k, k); if (c === 0) return [m, true]; if (c < 0) lo = m + 1; else hi = m; } return [lo, false]; }
  get(k) { if (this.type === 'tree') { const [i, f] = this.tpos(k); return f ? this.list[i] : null; } return this.b[this.idx(this.vm.spread(k))].find(e => this.vm.same(e.k, k)) || null; }
  put(k, v) {
    const g = this.get(k); if (g) { const o = g.v; g.v = v; return o; } const e = { k, v }; this.n++;
    if (this.vm.model !== 'java' && this.type !== 'tree') { if (this.vm.model === 'net' && this.free.length) e.i = this.free.pop(); else { if (this.slots.length >= this.mcap) { if (this.vm.model === 'v8') { if (this.n - 1 > this.mcap / 2) this.mcap *= 2; this.slots = this.slots.filter(Boolean); this.slots.forEach((q, i) => { q.i = i; }); } else this.mcap = nextPrime(this.mcap ? this.mcap * 2 : 3); this.vm.tick(this.n - 1); } e.i = this.slots.length; } this.slots[e.i] = e; }
    if (this.type === 'tree') { this.list.splice(this.tpos(k)[0], 0, e); return null; }
    this.table = 1; this.b[this.idx(this.vm.spread(k))].push(e); if (this.type === 'linked') this.list.push(e);
    if (this.n > this.cap * .75) { const all = this.b.flat(); this.cap *= 2; this.b = Array.from({ length: this.cap }, () => []); for (const x of all) { this.b[this.idx(this.vm.spread(x.k))].push(x); } if (this.vm.model === 'java') this.vm.tick(this.n); } return null;
  }
  del(k) { const g = this.get(k); if (!g) return null; this.n--; if (g.i != null) { this.slots[g.i] = null; this.free.push(g.i); } if (this.type !== 'hash') this.list.splice(this.list.indexOf(g), 1); if (this.type !== 'tree') { const b = this.b[this.idx(this.vm.spread(k))]; b.splice(b.indexOf(g), 1); } return g; }
  label(e, b) { if (this.type === 'tree') return ''; if (this.vm.model === 'java') return `bucket ${b}`; const k = e.k; return `entry ${e.i}` + (this.vm.model === 'net' && (k.k === 'int' || k.k === 'char') ? `, bucket ${((k.k === 'char' ? k.v | (k.v << 16) : k.v) >>> 0) % this.mcap}` : ''); }
  each(f) { if (this.vm.model !== 'java' && this.type !== 'tree') { [...this.slots].forEach(e => e && f(e, null)); return; } if (this.type === 'hash') this.b.forEach((b, i) => b.forEach(e => f(e, i))); else [...this.list].forEach(e => f(e, this.type === 'tree' ? null : this.idx(this.vm.spread(e.k)))); }
}

/* Which variables are used as an index into which array, so the page can draw pointers. */
function indexVars(classes) {
  const out = {};
  for (const c of Object.values(classes)) for (const m of [...c.methods, ...c.ctors]) {
    const t = out[m.name] = out[m.name] || {}; const add = (a, i) => { if (i && i.k === 'name') (t[a] = t[a] || new Set()).add(i.name); };
    (function w(x) { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(w); if (x.k === 'index' && x.o.k === 'name') add(x.o.name, x.i); if (x.k === 'index' && x.o.k === 'index' && x.o.o.k === 'name') add(x.o.o.name + '[]', x.i); if (x.k === 'call' && x.o?.k === 'name' && ['charAt', 'get'].includes(x.name)) add(x.o.name, x.args[0]); for (const k in x) if (k !== 'type' && k !== 'v') w(x[k]); })(m.body);
  }
  return out;
}
const NODES = { ListNode: 'class ListNode {\n    int val;\n    ListNode next;\n    ListNode() {}\n    ListNode(int val) { this.val = val; }\n    ListNode(int val, ListNode next) { this.val = val; this.next = next; }\n}\n', TreeNode: 'class TreeNode {\n    int val;\n    TreeNode left, right;\n    TreeNode() {}\n    TreeNode(int val) { this.val = val; }\n    TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }\n}\n' };
/* A pasted LeetCode answer has no main. Write one with sample inputs. */
function addMain(src) {
  const cls = new Parser(src).program(); const has = Object.values(cls).some(c => c.methods.some(m => m.name === 'main')); let pre = '';
  for (const n in NODES) if (new RegExp('\\b' + n + '\\b').test(src) && !cls[n]) pre += NODES[n] + '\n';
  if (has) return pre + src;
  const c = cls.Solution || Object.values(cls).find(c => c.name !== 'Main' && c.methods.length && !NODES[c.name]) || cls.Main; const called = new Set(); (src.match(/\b\w+(?=\s*\()/g) || []).forEach((w, i, a) => { if (a.indexOf(w) !== i) called.add(w); });
  const m = c.methods.find(m => !called.has(m.name)) || c.methods[c.methods.length - 1]; if (!m) return pre + src;
  const samp = t => { const s = typeStr(t); return { int: '3', long: '3L', double: '2.0', boolean: 'true', char: "'a'", String: '"abcabcbb"', 'int[]': 'new int[]{2, 7, 11, 15}', 'int[][]': 'new int[][]{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}', 'char[]': '"hello".toCharArray()', 'String[]': 'new String[]{"flower", "flow", "flight"}', 'List<Integer>': 'Arrays.asList(4, 1, 3)', ListNode: 'new ListNode(1, new ListNode(2, new ListNode(3)))', TreeNode: 'new TreeNode(4, new TreeNode(2), new TreeNode(6))' }[s] || 'null'; };
  const dec = m.params.map(p => `        ${typeStr(p.type)} ${p.name} = ${(p.name === 'target' && typeStr(p.type) === 'int' ? '9' : samp(p.type))};\n`).join('');
  const call = `${m.isStatic ? (c === cls.Main ? '' : c.name + '.') : `new ${c.name}().`}${m.name}(${m.params.map(p => p.name).join(', ')})`, rt = typeStr(m.type);
  const body = m.type.name === 'void' && !m.type.dims ? `        ${call};\n` : `        ${rt} answer = ${call};\n        System.out.println(${m.type.dims === 1 ? 'Arrays.toString(answer)' : m.type.dims ? 'Arrays.deepToString(answer)' : 'answer'});\n`;
  return pre + src.replace(/\s*$/, '\n\n') + `class Main {\n    // Sample input. Change it to test your own case.\n    public static void main(String[] args) {\n${dec}${body}    }\n}\n`;
}
const parse = src => new Parser(src).program();
function withMain(classes, body) {
  const m = new Parser(`static void main() { ${body} }`).program().Main.methods[0]; const out = {}; let done = false;
  for (const n in classes) { const c = classes[n]; const has = c.methods.some(x => x.name === 'main'); if (has) done = true; out[n] = has ? { ...c, methods: [...c.methods.filter(x => x.name !== 'main'), { ...m, cls: n }] } : c; }
  if (!done) out.Main = { ...out.Main, methods: [...out.Main.methods, m] }; return out;
}
const run = (classes, o) => new (classes.Main?.lang === 'cs' ? root.DSA._.CsVM : VM)(classes, o).run();

/* Growth classes and a simple best-fit against measured points. */
const F = { '1': () => 1, 'log n': n => Math.log2(n + 1), 'n': n => n, 'n log n': n => n * Math.log2(n + 1), 'n²': n => n * n, 'n³': n => n ** 3, '1.6ⁿ': n => 1.618 ** n, '2ⁿ': n => 2 ** n, 'n!': n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; } };
function fitTo(name, pts) { const f = F[name], xs = pts.map(p => f(p.n)), ys = pts.map(p => p.y), w = ys.map(y => 1 / Math.max(1, y) ** 1.6); const W = w.reduce((a, b) => a + b), mx = xs.reduce((s, x, i) => s + w[i] * x, 0) / W, my = ys.reduce((s, y, i) => s + w[i] * y, 0) / W; let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += w[i] * (x - mx) * (ys[i] - my); sxx += w[i] * (x - mx) ** 2; }); const a = sxx ? sxy / sxx : 0, b = my - a * mx; const err = Math.sqrt(xs.reduce((s, x, i) => s + ((a * x + b - ys[i]) / Math.max(1, ys[i])) ** 2, 0) / xs.length); return { name, a, b, err, at: n => a * f(n) + b }; }
function bestFit(pts) { const lo = Math.min(...pts.map(p => p.y)), hi = Math.max(...pts.map(p => p.y)); if (hi - lo <= Math.max(1, lo * .12)) return fitTo('1', pts); const all = Object.keys(F).filter(n => n !== '1').map(n => fitTo(n, pts)).filter(f => f.a > 0); const m = Math.min(...all.map(f => f.err)); return all.find(f => f.err <= m * 1.15 + .004) || fitTo('1', pts); }

root.DSA = { _: { VM, Parser, JMap, JavaError, Unsupported, Limit, V, I, B, S, D, L, R, NULL, VOID, typeStr, tokenize, PRIM, MODS, BOX, neg, toD, dstr, isNum, COLL }, parse, run, withMain, indexVars, addMain, F, fitTo, bestFit, hex, Unsupported };
})(typeof globalThis !== 'undefined' ? globalThis : window);
