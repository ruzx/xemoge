// Маленький «движок» ионных реакций на таблице растворимости: по двум веществам находит молекулярное, полное и
// сокращённое ионные уравнения и видимый признак. Всё, что таблица не решает однозначно, возвращается как null —
// такие случаи в задания не попадают.
import { SOLUBILITY, SOL_CAT } from './tables.js';
const CAT = { H: 1, Li: 1, Na: 1, K: 1, NH4: 1, Ag: 1, Ba: 2, Ca: 2, Mg: 2, Zn: 2, Cu: 2, Al: 3, Cr: 3 };
const AN = { OH: 1, F: 1, Cl: 1, Br: 1, I: 1, NO3: 1, HCO3: 1, S: 2, SO3: 2, SO4: 2, CO3: 2, SiO3: 2, PO4: 3 };
const RE = new RegExp(`^\\(?(NH4|Ag|Al|Ba|Ca|Cr|Cu|Fe|Li|Mg|Na|Zn|H|K)\\)?(\\d*)\\(?(${Object.keys(AN).sort((a, b) => b.length - a.length).join('|')})\\)?(\\d*)$`);
export function split(f) {
  const m = f === 'H2O' ? null : f.match(RE); if (!m) return null;
  const cn = +(m[2] || 1), an = +(m[4] || 1), aq = AN[m[3]], cq = CAT[m[1]] || an * aq / cn;
  return cn * cq === an * aq ? { c: m[1], cq, cn, a: m[3], aq, an } : null;
}
const ch = (s, q, sign) => `${s}^${q > 1 ? q : ''}${sign}`;
export const cat = s => ch(s.c, s.cq, '+'), ani = s => ch(s.a, s.aq, '-');
const poly = x => /[A-Z].*[A-Z]|\d/.test(x);
const wrap = (x, n) => n === 1 ? x : poly(x) ? `(${x})${n}` : x + n;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
export function salt(c, cq, a, aq) { const g = gcd(cq, aq); return wrap(c, aq / g) + wrap(a, cq / g); }
const WEAK = ['H2S', 'H2SiO3', 'HF', 'H3PO4', 'H2SO3', 'H2CO3'];
/** Р, М, Н, ?, – по экзаменационной таблице; кислоты считаем растворимыми, кроме H2SiO3 */
export function sol(f) {
  const s = split(f); if (!s) return null;
  if (s.c === 'H') return f === 'H2SiO3' ? 'Н' : 'Р';
  const row = SOLUBILITY[ani(s)]; return row ? row[SOL_CAT.indexOf(cat(s))] : null;
}
export const strong = f => f === 'Ca(OH)2' || (sol(f) === 'Р' && !WEAK.includes(f));
const add = (o, k, n) => { o[k] = (o[k] || 0) + n; };
function ionize(list) {   // [[k, f]] → {частица: число}
  const o = {};
  for (const [k, f] of list) { const s = strong(f) && split(f); if (s) { add(o, cat(s), k * s.cn); add(o, ani(s), k * s.an); } else add(o, f, k); }
  return o;
}
const show = o => Object.entries(o).filter(([, n]) => n > 0).map(([f, n]) => (n > 1 ? n : '') + f).join(' + ');
const showM = l => l.map(([k, f]) => (k > 1 ? k : '') + f).join(' + ');
/** ионные уравнения для готового молекулярного: L и R — списки [коэффициент, формула] */
export function ionic(L, R) {
  const l = ionize(L), r = ionize(R), nl = { ...l }, nr = { ...r };
  for (const k of Object.keys(nl)) if (nr[k]) { const m = Math.min(nl[k], nr[k]); nl[k] -= m; nr[k] -= m; }
  const all = [...Object.values(nl), ...Object.values(nr)].filter(Boolean); const g = all.reduce(gcd, 0) || 1;
  for (const o of [nl, nr]) for (const k of Object.keys(o)) o[k] /= g;
  return { mol: `${showM(L)} = ${showM(R)}`, full: `${show(l)} = ${show(r)}`, net: `${show(nl)} = ${show(nr)}` };
}
/** реакция обмена двух веществ: { mol, full, net, out } | 'none' (не идёт) | null (таблица не даёт ответа) */
export function exchange(f1, f2) {
  let a = split(f1), b = split(f2); if (!a || !b) return null;
  if (a.c === b.c && a.cq === b.cq || a.a === b.a) return 'none';
  if (WEAK.includes(f1) || WEAK.includes(f2)) return null;
  // возможно окисление-восстановление или гидролиз: азотная кислота с сульфитами, сульфидами, иодидами, Fe²⁺; соли Fe³⁺ и Cu²⁺
  for (const [x, y] of [[a, b], [b, a]]) if ((f1 === 'HNO3' || f2 === 'HNO3') && (['S', 'SO3', 'I'].includes(y.a) || y.c === 'Fe' && y.cq === 2)
    || x.c === 'Fe' && x.cq === 3 && ['S', 'SO3', 'I', 'CO3', 'HCO3'].includes(y.a) || x.c === 'Cu' && ['I', 'SO3', 'CO3'].includes(y.a)) return null;
  const s1 = strong(f1), s2 = strong(f2);
  if (!s1 || !s2) {   // нерастворимое реагирует только с сильной кислотой
    const [ins, x, okx] = s1 ? [f2, a, s1] : [f1, b, s2];
    if (!okx) return 'none';
    if (sol(ins) !== 'Н') return null;
    if (x.c !== 'H') return 'none';
    if (!['OH', 'CO3', 'SO3'].includes(split(ins).a)) return ['SO4', 'Cl'].includes(split(ins).a) ? 'none' : null;
  }
  const lcm = (x, y) => x * y / gcd(x, y);
  // c1a2 и c2a1: n1·cn1·q1 = n2·an2·|q2| — уравниваем по зарядам
  const Q1 = a.cn * a.cq, Q2 = b.cn * b.cq, L = lcm(Q1, Q2), n1 = L / Q1, n2 = L / Q2;
  const mk = (c, cq, an, aq) => { const f = salt(c, cq, an, aq); const s = split(f); return s ? [L / (s.cn * s.cq), f] : null; };
  const p1 = mk(a.c, a.cq, b.a, b.aq), p2 = mk(b.c, b.cq, a.a, a.aq);
  const out = []; let drive = false;
  const special = (c, an, k) => {   // нестойкие продукты и вода
    if (c === 'H' && an === 'OH') return [[k, 'H2O']];
    if (c === 'H' && an === 'CO3') return [[k, 'CO2'], [k, 'H2O']];
    if (c === 'H' && an === 'HCO3') return [[k, 'CO2'], [k, 'H2O']];
    if (c === 'H' && an === 'SO3') return [[k, 'SO2'], [k, 'H2O']];
    if (c === 'NH4' && an === 'OH') return [[k, 'NH3'], [k, 'H2O']];
    return null;
  };
  for (const [c, cq, an, aq] of [[a.c, a.cq, b.a, b.aq], [b.c, b.cq, a.a, a.aq]]) {
    const sp = special(c, an, c === 'H' || c === 'NH4' ? L / aq * 1 : L);
    if (sp) { out.push(...sp.map(([k, f]) => [k, f])); drive = true; continue; }
    if (an === 'HCO3' || (an === 'OH' && c === 'Ag')) { if (['Na', 'K'].includes(c)) { out.push(mk(c, cq, an, aq)); continue; } if (an === 'HCO3' && ['Ba', 'Ca', 'Mg'].includes(c)) { out.push([L / cq, `${c}(HCO3)2`]); continue; } return null; }
    const [k, f] = mk(c, cq, an, aq), s = sol(f);
    if (WEAK.includes(f)) { if (f === 'H3PO4' || f === 'HF') return null; drive = true; }
    else if (s === 'Н') drive = true;
    else if (s !== 'Р') return null;
    out.push([k, f]);
  }
  if (!drive) return 'none';
  if (a.a === 'HCO3' && b.a === 'OH' || b.a === 'HCO3' && a.a === 'OH') return null;
  out.sort((x, y) => (y[1] === 'H2O' ? 0 : 1) - (x[1] === 'H2O' ? 0 : 1));
  const g = [n1, n2, ...out.map(x => x[0])].reduce(gcd, 0), d = l => l.map(([k, f]) => [k / g, f]);
  const lhs = d([[n1, f1], [n2, f2]]), rhs = d(out);
  return { ...ionic(lhs, rhs), out: rhs.map(x => x[1]), lhs, rhs };
}
const COLOR = { white: ['BaSO4', 'BaCO3', 'BaSO3', 'AgCl', 'CaCO3', 'MgCO3', 'Mg(OH)2', 'Al(OH)3', 'Zn(OH)2', 'Ba3(PO4)2', 'Ca3(PO4)2', 'Mg3(PO4)2', 'CaSO3', 'BaSiO3', 'CaSiO3', 'H2SiO3'], cream: ['AgBr'], yellow: ['AgI', 'Ag3PO4'], blue: ['Cu(OH)2'], green: ['Fe(OH)2'], brown: ['Fe(OH)3'], black: ['CuS', 'FeS', 'Ag2S'], gas: ['CO2', 'H2'], gasSO2: ['SO2'], gasNH3: ['NH3'], gasSmell: ['H2S'] };
const SIGN = Object.fromEntries(Object.entries(COLOR).flatMap(([k, l]) => l.map(f => [f, k])));
const ACT = ['Li', 'K', 'Ba', 'Ca', 'Na', 'Mg', 'Al', 'Mn', 'Zn', 'Cr', 'Fe', 'Ni', 'Sn', 'Pb', 'H', 'Cu', 'Hg', 'Ag'];
const NEUTRAL_A = ['Cl', 'Br', 'I', 'NO3', 'SO4'], NEUTRAL_C = ['Li', 'Na', 'K', 'Ba', 'Ca'];
/** что увидим, если к раствору (или осадку) x добавить y: ключ признака, 'none' — без видимых изменений, null — не знаем */
export function observe(x, y) {
  for (const [p, q] of [[x, y], [y, x]]) {
    const s = split(p);
    if (q === 'фенолфталеин' || q === 'лакмус' || q === 'метилоранж') {
      if (!s || !strong(p)) return null;
      if (s.a === 'OH') return { фенолфталеин: 'crimson', лакмус: 'litBlue', метилоранж: 'moYellow' }[q];
      if (s.c === 'H') return { фенолфталеин: 'none', лакмус: 'litRed', метилоранж: 'red' }[q];
      return NEUTRAL_A.includes(s.a) && NEUTRAL_C.includes(s.c) ? 'none' : null;
    }
    if (ACT.includes(q)) {
      if (!s) return null;
      if (['Li', 'K', 'Ba', 'Ca', 'Na'].includes(q)) return null;
      if (s.c === 'H') return s.a === 'NO3' || !strong(p) ? null : ACT.indexOf(q) < ACT.indexOf('H') ? 'gas' : 'none';
      if (!strong(p)) return 'none';
      if (s.a === 'OH') return ['Al', 'Zn'].includes(q) ? 'gas' : 'none';
      if (q === 'Cu' && s.c === 'Fe' && s.cq === 3) return null;
      const more = ACT.indexOf(q) < ACT.indexOf(s.c); if (s.c === 'NH4') return q === 'Cu' ? 'none' : null;
      return more ? (s.c === 'Cu' && q !== 'Al' ? 'copper' : null) : 'none';
    }
    if (['Al(OH)3', 'Zn(OH)2'].includes(p) && ['NaOH', 'KOH'].includes(q)) return 'dissolve';
  }
  // белый осадок гидроксида алюминия или цинка растворяется в избытке щёлочи
  for (const [p, q] of [[x, y], [y, x]]) if (['NaOH', 'KOH'].includes(q) && strong(p) && ['Al', 'Zn'].includes(split(p)?.c)) return 'amph';
  const r = exchange(x, y);
  if (r === 'none' || r === null) return r;
  if (!strong(x) || !strong(y)) return r.out.includes('CO2') ? 'gas' : r.out.includes('SO2') ? 'gasSO2' : 'dissolve';
  const signs = [...new Set(r.out.filter(f => !strong(f) && f !== 'H2O').map(f => SIGN[f] ?? '?'))];
  if (!signs.length) return 'none';
  return signs.length === 1 && signs[0] !== '?' ? signs[0] : null;
}
