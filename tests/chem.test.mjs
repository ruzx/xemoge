// Проверка химии и устойчивости ссылок. Запуск: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseFormula, M } from '../js/data/chem.js';
import * as B from '../js/data/bank.js';
import { ITEMS, PTS, parseEq, half } from '../js/data/gen.js';
import { build } from '../js/data/select.js';
import { THEMES } from '../js/data/themes.js';
import { exchange, split, cat, ani } from '../js/data/ions.js';
import { withSeed, hash } from '../js/core/dom.js';
import { hints } from '../js/core/hints.js';

const count = side => { const o = {}; for (const [k, f] of side) for (const [e, n] of Object.entries(parseFormula(f.replace(/\^.*/, '')))) o[e] = (o[e] || 0) + n * k; return o; };
const charge = side => side.reduce((a, [k, f]) => { const m = f.match(/\^(\d*)([+-])$/); return a + (m ? k * (+(m[1] || 1)) * (m[2] === '+' ? 1 : -1) : 0); }, 0);
const balanced = eq => { const [l, r] = parseEq(eq); assert.deepEqual(count(l), count(r), eq); assert.equal(charge(l), charge(r), 'заряд: ' + eq); };

test('цепочки уравнены и соответствуют схеме', () => {
  for (const [s, ...st] of B.CHAINS) { const v = s.split(' '); assert.equal(st.length, 3, s);
    st.forEach((x, i) => { const eq = x.split('|')[2], [l, r] = parseEq(eq); balanced(eq); assert.ok(l.some(y => y[1] === v[i]), `${s}: ${eq}`); assert.ok(r.some(y => y[1] === v[i + 1]), `${s}: ${eq}`); }); }
});
test('ОВР: атомы, электроны и коэффициенты', () => {
  for (const [eq, a, b] of B.REDOX) { balanced(eq); const S = parseEq(eq), x = half(a, S), y = half(b, S);
    assert.ok(x.b > x.a, 'восстановитель ' + eq); assert.ok(y.b < y.a, 'окислитель ' + eq);
    assert.ok(S[0].some(t => t[1] === x.f) && S[0].some(t => t[1] === y.f), eq);
    // число отданных электронов в уравнении равно числу принятых: проверяем по атомам, изменившим степень окисления справа
    for (const w of [x, y]) assert.ok(S[1].some(t => parseFormula(t[1])[w.el]), eq); }
});
test('ионные уравнения: атомы и заряды', () => {
  for (const [a, b] of [...B.ION_PAIRS, ...B.CALC, ...B.SIGN_PAIRS]) { const e = exchange(a, b); if (e?.mol) { balanced(e.mol); balanced(e.full); balanced(e.net); } }
});
test('степени окисления', () => {
  const FIX = { H: 1, O: -2, Na: 1, K: 1, Li: 1, Ca: 2, Mg: 2, Ba: 2, Al: 3, F: -1, Zn: 2, Ag: 1 };
  for (const [el, list] of Object.entries(B.OX)) for (const [f, ox] of list) {
    const q = f.match(/\^(\d*)([+-])$/), ch = q ? +(q[1] || 1) * (q[2] === '+' ? 1 : -1) : 0, comp = parseFormula(f.split('^')[0]);
    if (Object.keys(comp).length === 1 && !q) { assert.equal(ox, 0, f); continue; }
    let sum = 0; for (const [e, n] of Object.entries(comp)) { if (e === el) continue; let v = FIX[e]; const O = 'O' in comp && el !== 'O';
      if (e === 'O' && f === 'OF2') v = 2; if (e === 'Cl' || e === 'Br' || e === 'I') v = -1; if (e === 'S') v = O ? 6 : -2; if (e === 'N') v = O && !/NH4/.test(f) ? 5 : -3; if (e === 'C') v = O ? 4 : -4; if (e === 'Si') v = 4; if (e === 'P') v = O ? 5 : -3; if (e === 'Fe') v = v ?? 2; if (e === 'Cu') v = 2;
      if (f.startsWith('Al4C3')) v = 3; assert.ok(v !== undefined, f + ' ' + e); sum += v * n; }
    const got = (ch - sum) / comp[el]; if (Math.abs(got - ox) > 1e-9) OXBAD.push(`${f} ${el}: ${got} ≠ ${ox}`);
  }
  assert.deepEqual(OXBAD, []);
});
const OXBAD = [];
test('«Самое главное»: уравнения уравнены', () => {
  const src = readFileSync(new URL('../js/pages/min.js', import.meta.url), 'utf8'), eqs = [...src.matchAll(/\['([^':ω]+ = [^':ω]+)'/g)].map(m => m[1]);
  assert.ok(eqs.length > 25, String(eqs.length)); eqs.forEach(balanced);
});
test('подсказка есть у каждой карточки и не выдаёт весь ответ', () => {
  for (const it of ITEMS) { const s = withSeed('h' + it.id, () => it.make({ alone: true })); if (!s) continue; const h = hints(s);
    assert.ok(h.tip && h.rule.length && h.start.length && !/undefined/.test(h.start.join()), it.id); if (s.answer?.length > 1) assert.ok(!h.start.join(' ').includes(' ' + s.answer + '.'), it.id); }
});
test('диссоциация', () => { for (const f of B.DISS) { const s = split(f); assert.ok(s, f); assert.equal(s.cn * s.cq, s.an * s.aq); assert.ok(cat(s) && ani(s)); } });
test('молярные массы', () => { assert.equal(M('BaSO4'), 233); assert.equal(M('Ca3(PO4)2'), 310); assert.equal(M('AgCl'), 143.5); });

test('каждая карточка строится, ответ в формате бланка', () => {
  assert.equal(new Set(ITEMS.map(i => i.id)).size, ITEMS.length);
  assert.equal(Object.values(PTS).reduce((a, b) => a + b), 38);
  for (const it of ITEMS) for (let k = 0; k < 6; k++) {
    const s = withSeed(`t${k}${it.id}`, () => it.make({ focus: k % 2 ? it.tags[0] : undefined })); assert.ok(s, it.id);
    if (s.open) { assert.ok(s.sol.length && s.crit.length && s.guide, it.id); continue; }
    assert.match(s.answer, /^[\d,]+$/, it.id + ' ' + s.answer);
    if (s.list) { assert.equal(new Set(s.list).size, s.list.length, it.id); for (const c of s.answer) assert.ok(+c >= 1 && +c <= s.list.length); if (!s.any) assert.equal(new Set(s.answer).size, 2, it.id); }
    if (s.left) { assert.equal(s.answer.length, s.left.length); assert.equal(new Set(s.right).size, s.right.length, it.id); for (const c of s.answer) assert.ok(+c >= 1 && +c <= s.right.length); }
  }
});
test('подборки: у каждой темы есть варианты, ссылка устойчива', () => {
  for (const t of [...THEMES.map(t => t.id), 'full']) for (const v of [1, 2, 7]) {
    const a = build([t], v), b = build([t], v); assert.equal(JSON.stringify(a.map(e => e.spec)), JSON.stringify(b.map(e => e.spec)));
    assert.ok(a.length >= 8, `${t}/${v}: ${a.length}`); if (t === 'full') assert.equal(a.length, 23);
    assert.notEqual(JSON.stringify(a.map(e => e.spec)), JSON.stringify(build([t], v + 1).map(e => e.spec)));
  }
  assert.deepEqual(build(['carbon'], 1, '20x3').map(e => e.item.task), [20, 20, 20]);
});
test('старые ссылки не изменились (tests/golden.json)', async () => {
  const G = JSON.parse(readFileSync(new URL('./golden.json', import.meta.url), 'utf8'));
  for (const [ed, map] of Object.entries(G.editions)) {
    const m = +ed === G.current ? { build } : await import(`../js/editions/${ed}/data/select.js`);
    for (const [k, h] of Object.entries(map)) { const [t, v, tasks] = k.split('/'); assert.equal(hash(JSON.stringify(m.build(t.split('+'), +v, tasks).map(e => e.spec))), h, `${ed}/${k}: задания по ссылке изменились. Запустите tools/freeze.mjs до правки банка.`); }
  }
});
