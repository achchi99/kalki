/* var yopilishi triaji: funksiya doirasidagi `var V` (blok ichida e'lon qilingan) tashqi doiradagi shu nomli o'zgaruvchini yopadi;
   V ga murojaatlardan birortasi e'lon bloki TASHQARISIDA bo'lsa — XATO (u yerda kod tashqi o'zgaruvchini nazarda tutgan, lekin ichki — undefined). */
const fs = require('fs'), espree = require('espree'), es = require('eslint-scope');
const files = process.argv.slice(2), out = [];
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8'), ast = espree.parse(src, { ecmaVersion: 2022, sourceType: 'script', range: true, loc: true });
  const sm = es.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
  const parents = new Map(); (function walk(n, p) { if (!n || typeof n.type !== 'string') return; parents.set(n, p); for (const k of Object.keys(n)) { if (k === 'parent') continue; const v = n[k]; if (Array.isArray(v)) v.forEach((c) => c && typeof c.type === 'string' && walk(c, n)); else if (v && typeof v.type === 'string') walk(v, n); } })(ast, null);
  const blockOf = (n) => { let p = parents.get(n); while (p && !/^(SwitchCase|BlockStatement|ForStatement|ForInStatement|ForOfStatement|FunctionDeclaration|FunctionExpression|ArrowFunctionExpression|Program)$/.test(p.type)) p = parents.get(p); return p; };
  for (const sc of sm.scopes) for (const v of sc.variables) {
    if (!v.defs.length || v.defs[0].type !== 'Variable' || v.defs[0].kind !== 'var') continue;
    let up = sc.upper, outer = null; while (up && !outer) { outer = up.set.get(v.name) || null; up = up.upper; } if (!outer) continue;
    const blocks = v.defs.map((d) => blockOf(d.name)), fnBody = sc.block;
    const inFn = blocks.every((b) => b && b !== fnBody && b.type !== 'Program' && !/Function/.test(b.type));
    const outside = v.references.filter((r) => !blocks.some((b) => r.identifier.range[0] >= b.range[0] && r.identifier.range[1] <= b.range[1]));
    out.push({ f: f.split('/').pop(), line: v.defs[0].name.loc.start.line, name: v.name, outerLine: outer.defs[0] ? outer.defs[0].name.loc.start.line : 0, block: inFn ? blocks[0].type : 'fn', bug: inFn && outside.length > 0, refsOut: outside.map((r) => r.identifier.loc.start.line) });
  }
}
console.log(JSON.stringify(out));
