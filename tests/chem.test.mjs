// Проверка химии в данных: баланс атомов в уравнениях, электронный баланс в ОВР, заряды в ионных уравнениях,
// степени окисления (сумма = заряду). Запуск: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFormula, M } from '../js/data/chem.js';
import * as B from '../js/data/bank.js';

const FIXED = { H: 1, O: -2, Na: 1, K: 1, Li: 1, Ca: 2, Mg: 2, Ba: 2, Al: 3, F: -1, Zn: 2, Ag: 1 };
const clean = f => f.replace(/[↓↑]/g, '').replace(/\(.*?(t|кат|конц|разб|изб|недост).*?\)/g, '').trim();
function side(s) {
  const tot = {};
  for (let part of s.split(' + ')) {
    part = clean(part); if (!part) continue;
    const m = part.match(/^(\d+)([A-Z(].*)$/); const k = m ? +m[1] : 1; const f = m ? m[2] : part;
    for (const [e, n] of Object.entries(parseFormula(f.replace(/\^.*/, '')))) tot[e] = (tot[e] || 0) + n * k;
  }
  return tot;
}
const eqBalanced = eq => { const [l, r] = eq.split(/→|⇄/).map(x => x.replace(/\(t\)|\(кат\.[^)]*\)|\(кат\. [^)]*, t\)/g, '')); return [side(l), side(r)]; };

test('уравнения цепочек и расчётов уравнены', () => {
  const eqs = [...B.CHAINS.flatMap(c => c.steps.map(s => s[2])), ...B.CALC.map(c => c.eq), ...B.EXPERIMENTS.flatMap(x => x.rx.map(r => r[0]).filter(e => e.includes('→'))),
    ...B.REACTIONS.map(r => r[0])];
  for (const eq of eqs) { const [l, r] = eqBalanced(eq); assert.deepEqual(l, r, eq); }
});
test('ОВР: атомы и электроны', () => {
  for (const r of B.REDOX) {
    const L = {}, R = {};
    for (const [k, f] of r.eq) for (const [e, n] of Object.entries(parseFormula(f))) L[e] = (L[e] || 0) + n * k;
    for (const [k, f] of r.pr) for (const [e, n] of Object.entries(parseFormula(f))) R[e] = (R[e] || 0) + n * k;
    assert.deepEqual(L, R, JSON.stringify(r.eq));
  }
});
test('степени окисления в задании 4 дают правильный заряд', () => {
  for (const [el, list] of Object.entries(B.OX)) for (const [f, ox] of list) {
    const charge = f.includes('^') ? (f.endsWith('-') ? -1 : 1) * (parseInt(f.split('^')[1]) || 1) : 0;
    const comp = parseFormula(f.split('^')[0]);
    let sum = 0, unknown = 0;
    for (const [e, n] of Object.entries(comp)) {
      if (e === el) { unknown += n; continue; }
      let v = FIXED[e];
      if (e === 'O' && f === 'OF2') v = 2;
      const hasO = 'O' in comp && el !== 'O';
      if (e === 'Cl') v = -1; if (e === 'S') v = hasO ? 6 : -2; if (e === 'N') v = hasO ? 5 : -3;
      if (e === 'C') v = 4; if (e === 'Fe') v = 2;
      assert.ok(v !== undefined, `${f}: нет с.о. для ${e}`);
      sum += v * n;
    }
    if (Object.keys(comp).length === 1) { assert.equal(ox, 0, f); continue; }
    assert.ok(Math.abs((charge - sum) / unknown - ox) < 1e-9, `${f}: ${el} ${(charge - sum) / unknown} ≠ ${ox}`);
  }
});
test('сокращённые ионные уравнения: заряд и атомы', () => {
  const nets = [...B.IONIC.map(r => r[1]), ...B.EXPERIMENTS.flatMap(x => x.rx.map(r => r[2])).filter(n => !n.startsWith('—'))];
  for (const net of nets) {
    const [l, r] = net.split('→');
    const ch = s => s.split(' + ').reduce((a, p) => { p = p.replace(/[↓↑]/g, '').trim(); const m = p.match(/^(\d+)?(.*)$/); const k = +(m[1] || 1); const c = m[2].includes('^') ? (m[2].endsWith('-') ? -1 : 1) * (parseInt(m[2].split('^')[1]) || 1) : 0; return a + k * c; }, 0);
    assert.equal(ch(l), ch(r), 'заряд: ' + net);
    assert.deepEqual(side(l), side(r), 'атомы: ' + net);
  }
});
test('молярные массы', () => { assert.equal(M('BaSO4'), 233); assert.equal(M('Ca3(PO4)2'), 310); assert.equal(M('AgCl'), 143.5); });
