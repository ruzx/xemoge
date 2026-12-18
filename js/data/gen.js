// Превращает справочные данные в «карточки» (items) для всех 23 заданий. У каждой карточки есть id
// (по нему работает скрытое повторение) и make() — каждый раз собирает новый вариант вопроса.
// Типы вопросов: choice, multi (выберите два), match (соответствие), order (последовательность),
// number (расчёт), coef (коэффициенты), steps (несколько шагов подряд).
import { ELEMENTS, EL, mainGroup, ROMAN, shells, HIGH_OXIDE, HYDRIDE, M, parseFormula } from './chem.js';
import * as B from './bank.js';
import { shuffle, pick, sample } from '../core/dom.js';

const F = s => `{${s}}`;                         // формула в тексте
const sgn = n => typeof n === 'string' ? n : n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0';
const num = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ',');
const uniq = a => [...new Set(a)];

const items = [];
const add = (task, id, kind, make, secs) => items.push({ id: `t${task}:${id}`, task, kind, make, secs: secs || { choice: 25, multi: 40, match: 50, order: 35, number: 90, steps: 150, ab: 35 }[kind] || 40 });

// ——— задание 1: элемент или простое вещество ———
B.ELEM_OR_SUBST.forEach(([text, k], i) => add(1, i, 'multi', () => {
  const same = sample(B.ELEM_OR_SUBST.filter(([t2, k2]) => k2 === k && t2 !== text), 1);
  const other = sample(B.ELEM_OR_SUBST.filter(([, k2]) => k2 !== k), 3);
  const what = k === 'e' ? 'о химическом элементе' : 'о простом веществе';
  return { type: 'multi', need: 2, prompt: `Выберите два утверждения, в которых говорится ${what}.`,
    options: [[text, true], ...same.map(s => [s[0], true]), ...other.map(s => [s[0], false])].map(([t, ok]) => ({ t, ok })),
    explain: k === 'e' ? `«${text}» — речь о составе, значит об элементе.` : `«${text}» — это свойство вещества, которое можно взять в руки (в колбу).` };
}));

// ——— задание 2: строение атома ———
const light = ELEMENTS.filter(e => e.z <= 20);
light.forEach(e => add(2, e.s, 'choice', () => {
  const sh = shells(e.z), g = mainGroup(e);
  const near = shuffle(light.filter(x => x !== e && (x.period === e.period || mainGroup(x) === g))).slice(0, 3);
  const name = x => `${x.name} (${x.s})`;
  const v = pick(e.z > 2 ? ['model', 'scheme', 'outer', 'layers'] : ['model', 'scheme']);
  if (v === 'model' || v === 'scheme') return { type: 'choice', pic: v === 'model' ? { atom: sh, z: e.z } : null,
    prompt: v === 'model' ? 'На рисунке — модель атома. Какой это элемент?' : `Схема распределения электронов по слоям: ${sh.join(', ')}. Атом какого элемента?`,
    options: [{ t: name(e), ok: true }, ...near.map(x => ({ t: name(x), ok: false, why: `у элемента ${x.s} схема ${shells(x.z).join(', ')}` }))],
    explain: `Всего электронов ${e.z} → порядковый номер ${e.z}: ${e.name}. Слоёв ${sh.length} → ${e.period}-й период, внешних электронов ${sh[sh.length - 1]} → ${ROMAN[g] || g}A группа.` };
  if (v === 'outer') {
    const right = sh[sh.length - 1];
    const opts = uniq([right, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8].filter(x => x !== right)).slice(0, 3)]);
    return { type: 'choice', prompt: `Сколько электронов на внешнем электронном слое атома ${e.name === 'водород' ? 'водорода' : e.name} (${e.s})?`,
      options: opts.map(x => ({ t: String(x), ok: x === right })), explain: `${e.s} в ${ROMAN[g]}A группе → ${right} внешних электронов (схема ${sh.join(', ')}).` };
  }
  const right = `${sh.length} слоя, ${sh[sh.length - 1]} внешних`;
  const fake = uniq([[e.period, g === 8 ? 8 : g], [g > 4 ? g - 3 : e.period + 1, sh[sh.length - 1]], [e.period, (g % 8) + 1], [sh[sh.length - 1], e.period], [e.period + 1, g]]
    .map(([a, b]) => `${a} слоя, ${b} внешних`)).filter(x => x !== right).slice(0, 3);
  return { type: 'choice', prompt: `Атом элемента ${e.s} (${e.name}). Сколько у него электронных слоёв и электронов на внешнем слое?`,
    options: [{ t: right, ok: true }, ...fake.map(t => ({ t, ok: false }))], explain: `Период ${e.period} → ${sh.length} слоя; группа ${ROMAN[g]}A → ${sh[sh.length - 1]} внешних электронов.` };
}));

// ——— задание 3: ряды элементов ———
const SERIES = [
  ['p2', 'period', ['Li', 'Be', 'B', 'C', 'N', 'O', 'F']], ['p3', 'period', ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl']],
  ['g1', 'group', ['Li', 'Na', 'K', 'Rb']], ['g2', 'group', ['Be', 'Mg', 'Ca', 'Sr', 'Ba']], ['g14', 'group', ['C', 'Si', 'Ge']],
  ['g15', 'group', ['N', 'P', 'As']], ['g16', 'group', ['O', 'S', 'Se']], ['g17', 'group', ['F', 'Cl', 'Br', 'I']],
];
const PROPS = { r: ['радиуса атома', 1], m: ['металлических свойств', 1], en: ['электроотрицательности', -1], nm: ['неметаллических свойств', -1] };
for (const [sid, type, els] of SERIES) for (const [pk, [pname, sign]] of Object.entries(PROPS)) add(3, `${sid}:${pk}`, 'order', () => {
  const three = sample(els, 3).map(s => EL[s]);
  const up = Math.random() < 0.5;
  // радиус растёт вниз по группе и влево по периоду
  const key = e => (type === 'group' ? e.z : -e.z) * sign;
  const sorted = [...three].sort((a, b) => (key(a) - key(b)) * (up ? 1 : -1));
  const where = type === 'group' ? 'в одной группе: сверху вниз радиус растёт, электроотрицательность падает' : 'в одном периоде: слева направо радиус уменьшается, электроотрицательность растёт';
  return { type: 'order', prompt: `Расположите элементы в порядке ${up ? 'увеличения' : 'уменьшения'} ${pname}.`, items: sorted.map(e => `${e.s} (${e.name})`),
    explain: `Элементы ${where}. Правильный порядок: ${sorted.map(e => e.s).join(' → ')}.` };
});

// ——— задание 6: два элемента ———
const main = ELEMENTS.filter(e => e.z <= 20 && e.type !== 'g' && e.s !== 'H');
const pairs = [];
for (const a of main) for (const b of main) if (a.z < b.z && (a.period === b.period || mainGroup(a) === mainGroup(b))) pairs.push([a, b]);
const gen = (e, cases) => e.name.replace(/ий$/, cases ? 'ия' : 'ий');
pairs.forEach(([a, b]) => add(6, `${a.s}${b.s}`, 'multi', () => {
  const ga = mainGroup(a), gb = mainGroup(b), sameP = a.period === b.period, sameG = ga === gb;
  const S = [];
  S.push([`Атомы ${a.s} и ${b.s} имеют одинаковое число электронных слоёв.`, sameP]);
  S.push([`Атомы ${a.s} и ${b.s} имеют одинаковое число электронов на внешнем слое.`, sameG]);
  S.push([`Оба элемента — ${a.type === 'm' ? 'металлы' : 'неметаллы'}.`, a.type === b.type]);
  S.push([`Радиус атома ${a.s} больше, чем у ${b.s}.`, sameP ? a.z < b.z : a.z > b.z]);
  S.push([`Электроотрицательность ${a.s} больше, чем у ${b.s}.`, a.en > b.en]);
  if (!['O', 'F'].includes(a.s) && !['O', 'F'].includes(b.s)) {
    const real = HIGH_OXIDE[ga], wrong = HIGH_OXIDE[ga === 7 ? 6 : ga + 1];
    S.push([`Оба элемента образуют высший оксид состава ${F(real)}.`, sameG]);
    S.push([`Оба элемента образуют высший оксид состава ${F(wrong)}.`, false]);
  }
  if (a.type === 'n' && b.type === 'n' && ga >= 4 && gb >= 4) S.push([`Оба образуют летучее водородное соединение.`, true]);
  if (a.type === 'm' || b.type === 'm') S.push([`Оба элемента образуют летучее водородное соединение.`, false]);
  S.push([`Заряд ядра атома ${a.s} равен +${a.z}.`, true]);
  S.push([`В атоме ${b.s} ${b.z + 1} электронов.`, false]);
  const tr = shuffle(S.filter(s => s[1])), fl = shuffle(S.filter(s => !s[1]));
  return { type: 'multi', need: 2, prompt: `Выберите два верных утверждения об элементах ${a.s} (${a.name}) и ${b.s} (${b.name}).`,
    options: [...tr.slice(0, 2), ...fl.slice(0, 3)].map(([t, ok]) => ({ t, ok })),
    explain: `${a.s}: ${a.period}-й период, ${ROMAN[ga]}A группа, Z = ${a.z}. ${b.s}: ${b.period}-й период, ${ROMAN[gb]}A группа, Z = ${b.z}.` };
}));

// ——— задание 4: степени окисления ———
for (const [el, list] of Object.entries(B.OX)) add(4, el, 'match', () => {
  for (let tries = 0; tries < 50; tries++) {
    const three = sample(list, 3);
    if (uniq(three.map(x => x[1])).length < 3) continue;
    const vals = uniq(list.map(x => x[1]));
    const extra = shuffle(vals.filter(v => !three.some(x => x[1] === v)))[0];
    const right = shuffle([...three.map(x => x[1]), extra]);
    return { type: 'match', prompt: `Установите соответствие между формулой частицы и степенью окисления ${EL[el].name === 'хлор' ? 'хлора' : 'элемента ' + el} в ней.`,
      left: three.map(([f, v]) => ({ t: F(f), a: right.indexOf(v) })), right: right.map(v => sgn(v)),
      explain: three.map(([f, v]) => `${F(f)}: ${el} ${sgn(v)}`).join('; ') + '. Сумма степеней окисления равна 0 в молекуле и заряду в ионе.' };
  }
}, 50);

// ——— задание 5: связь и решётка ———
for (const bt of ['i', 'p', 'n', 'm']) add(5, 'b' + bt, 'multi', () => {
  const yes = sample(B.BONDS.filter(x => x[1] === bt), 2), no = sample(B.BONDS.filter(x => x[1] !== bt), 3);
  return { type: 'multi', need: 2, prompt: `Выберите два вещества с ${B.BOND_NAME[bt].replace('ая', 'ой').replace('ая', 'ой')} связью.`,
    options: [...yes.map(x => ({ t: F(x[0]), ok: true })), ...no.map(x => ({ t: F(x[0]), ok: false, why: `${x[0]} — ${B.BOND_NAME[x[1]]}` }))],
    explain: [...yes, ...no].map(x => `${F(x[0])} — ${B.BOND_NAME[x[1]]}`).join('; ') + '.' };
});
for (const lt of ['I', 'A', 'M', 'Me']) add(5, 'l' + lt, 'choice', () => {
  const yes = pick(B.BONDS.filter(x => x[2] === lt)), no = sample(B.BONDS.filter(x => x[2] !== lt), 3);
  return { type: 'choice', prompt: `${B.LATTICE_NAME[lt][0].toUpperCase() + B.LATTICE_NAME[lt].slice(1)} кристаллическая решётка у вещества:`,
    options: [{ t: F(yes[0]), ok: true }, ...no.map(x => ({ t: F(x[0]), ok: false, why: `у ${x[0]} решётка ${B.LATTICE_NAME[x[2]]}` }))],
    explain: `${F(yes[0])}: решётка ${B.LATTICE_NAME[lt]}. ` + no.map(x => `${F(x[0])} — ${B.LATTICE_NAME[x[2]]}`).join('; ') + '.' };
});

// ——— задание 7: классы ———
const clsOf = f => Object.entries(B.CLASSES).find(([, [, l]]) => l.includes(f))?.[0];
for (const [ck, [cname, list]] of Object.entries(B.CLASSES)) add(7, ck, 'multi', () => {
  if (Math.random() < 0.5) {
    const yes = sample(list, 2), no = sample(Object.entries(B.CLASSES).filter(([k]) => k !== ck).flatMap(([, [, l]]) => l), 3);
    return { type: 'multi', need: 2, prompt: `Выберите две формулы, каждая из которых — ${cname}.`,
      options: [...yes.map(f => ({ t: F(f), ok: true })), ...no.map(f => ({ t: F(f), ok: false }))],
      explain: [...yes, ...no].map(f => `${F(f)} — ${B.CLASSES[clsOf(f)][0]}`).join('; ') + '.' };
  }
  const others = sample(Object.keys(B.CLASSES).filter(k => k !== ck), 3);
  const leftK = [ck, ...others.slice(0, 2)];
  const right = shuffle([ck, ...others]);
  const left = leftK.map(k => { const f = pick(B.CLASSES[k][1]); return { t: F(f), a: right.indexOf(k), f, k }; });
  return { type: 'match', prompt: 'Установите соответствие между формулой вещества и классом (группой), к которому оно относится.',
    left: shuffle(left), right: right.map(k => B.CLASSES[k][0]), explain: left.map(x => `${F(x.f)} — ${B.CLASSES[x.k][0]}`).join('; ') + '.' };
});

// ——— задание 8: с чем реагирует ———
for (const [x, r] of Object.entries(B.REACTS)) add(8, x, 'multi', () => {
  const yes = sample(r.y, 2), no = sample(r.n, 3);
  return { type: 'multi', need: 2, prompt: `Выберите два вещества, с которыми реагирует ${F(x)}${x === 'H2SO4' ? ' (разбавленная)' : ''}.`,
    options: [...yes.map(f => ({ t: F(f), ok: true })), ...no.map(f => ({ t: F(f), ok: false }))],
    explain: `${F(x)} — ${r.cls}. Реагирует с ${yes.map(F).join(' и ')}; не реагирует с ${no.map(F).join(', ')}.` };
});

// ——— задание 9: реакции простых веществ ———
for (const [el, rx, fakes] of B.SIMPLE_RX) add(9, el, 'match', () => {
  const three = sample(rx, 3);
  const extra = pick([...rx.filter(r => !three.includes(r)).map(r => r[1]), ...fakes]);
  const right = shuffle([...three.map(r => r[1]), extra]);
  return { type: 'match', prompt: 'Установите соответствие между реагирующими веществами и продуктами их взаимодействия.',
    left: three.map(([l, p]) => ({ t: tx2(l), a: right.indexOf(p) })), right: right.map(tx2),
    explain: three.map(([l, p]) => `${tx2(l)} → ${tx2(p)}`).join('; ') + '.' };
});
function tx2(s) { return s.replace(/([A-Z][A-Za-z0-9()[\]^+·-]*)/g, m => F(m)); }

// ——— задание 10: вещество → набор реагентов ———
const complex = Object.keys(B.REACTS).filter(x => !['O2', 'Cl2', 'S', 'H2', 'H2O', 'Fe', 'Zn', 'Cu', 'Mg'].includes(x));
const fits = (x, set) => { const r = B.REACTS[x]; if (set.every(s => r.y.includes(s))) return 1; if (set.some(s => r.n.includes(s))) return 0; return -1; };
for (const x0 of complex) add(10, x0, 'match', () => {
  for (let tries = 0; tries < 200; tries++) {
    const left = [x0, ...sample(complex.filter(x => x !== x0), 2)];
    const sets = left.map(x => sample(B.REACTS[x].y, 3));
    const pool = uniq(left.flatMap(x => [...B.REACTS[x].y, ...B.REACTS[x].n]));
    sets.push(sample(pool, 3));
    let ok = true;
    for (let i = 0; i < 3 && ok; i++) for (let j = 0; j < 4 && ok; j++) { const f = fits(left[i], sets[j]); if (f < 0 || (f === 1) !== (i === j)) ok = false; }
    if (!ok) continue;
    const order = shuffle([0, 1, 2, 3]);
    return { type: 'match', prompt: 'Установите соответствие между формулой вещества и реагентами, с каждым из которых оно может взаимодействовать.',
      left: left.map((x, i) => ({ t: F(x), a: order.indexOf(i) })), right: order.map(j => sets[j].map(F).join(', ')),
      explain: left.map((x, i) => `${F(x)} (${B.REACTS[x].cls}) реагирует с ${sets[i].map(F).join(', ')}`).join('. ') + '.' };
  }
  const r = B.REACTS[x0], yes = sample(r.y, 2), no = sample(r.n, 3);
  return { type: 'multi', need: 2, prompt: `Выберите два вещества, с которыми реагирует ${F(x0)}.`,
    options: [...yes.map(f => ({ t: F(f), ok: true })), ...no.map(f => ({ t: F(f), ok: false }))], explain: `${F(x0)} — ${r.cls}.` };
}, 60);

// ——— задание 11: классификация реакций ———
B.REACTIONS.forEach(([eq, p], i) => add(11, i, 'multi', () => {
  const S = [];
  for (const [k, name] of Object.entries(B.RTYPE)) if (p.t) S.push([name, p.t === k]);
  S.push(['окислительно-восстановительная', p.r]); S.push(['без изменения степеней окисления', !p.r]);
  if (p.rev !== undefined) { S.push(['обратимая', p.rev]); S.push(['необратимая', !p.rev]); }
  if (p.cat !== undefined) { S.push(['каталитическая', p.cat]); S.push(['некаталитическая', !p.cat]); }
  if (p.heat) { S.push(['экзотермическая', p.heat === 'exo']); S.push(['эндотермическая', p.heat === 'endo']); }
  const tr = sample(S.filter(s => s[1]), 2), fl = sample(S.filter(s => !s[1]), 3);
  return { type: 'multi', need: 2, prompt: `Выберите два понятия, которые характеризуют реакцию: ${tx2(eq)}`,
    options: [...tr, ...fl].map(([t, ok]) => ({ t, ok })), explain: 'Верно: ' + S.filter(s => s[1]).map(s => s[0]).join(', ') + '.' };
}));

// ——— задание 12: различить вещества ———
B.DISTINGUISH.forEach(([a, b, yes, no], i) => add(12, i, 'choice', () => {
  const r = pick(yes);
  return { type: 'choice', prompt: `С помощью какого реактива можно различить растворы ${F(a)} и ${F(b)}?`,
    options: [{ t: tx2(r), ok: true }, ...sample(no, 3).map(n => ({ t: tx2(n), ok: false, why: `${n} не даёт разных признаков с этими веществами` }))],
    explain: `${tx2(r)} даёт с одним из веществ видимый признак, а с другим — нет (или другой).` };
}));

// ——— задание 13: диссоциация ———
for (const n of [2, 3, 4, 5]) add(13, 'ions' + n, 'multi', () => {
  const strong = B.ELECTROLYTES.filter(e => e[2] === 's');
  const yes = sample(strong.filter(e => e[1] === n), 2), no = sample(strong.filter(e => e[1] !== n), 3);
  return { type: 'multi', need: 2, prompt: `Выберите два вещества, при полной диссоциации 1 моль которых образуется ${n} моль ионов.`,
    options: [...yes.map(e => ({ t: F(e[0]), ok: true })), ...no.map(e => ({ t: F(e[0]), ok: false }))],
    explain: [...yes, ...no].map(e => `${F(e[0])} → ${e[1]} моль ионов`).join('; ') + '.' };
});
for (const [k, what] of [['w', 'слабыми электролитами'], ['n', 'неэлектролитами'], ['s', 'сильными электролитами']]) add(13, k, 'multi', () => {
  const yes = sample(B.ELECTROLYTES.filter(e => e[2] === k), 2), no = sample(B.ELECTROLYTES.filter(e => e[2] !== k), 3);
  const kind = { s: 'сильный электролит', w: 'слабый электролит', n: 'неэлектролит' };
  return { type: 'multi', need: 2, prompt: `Выберите два вещества, которые являются ${what}.`,
    options: [...yes.map(e => ({ t: tx2(e[0]), ok: true })), ...no.map(e => ({ t: tx2(e[0]), ok: false }))],
    explain: [...yes, ...no].map(e => `${tx2(e[0])} — ${kind[e[2]]}`).join('; ') + '.' };
});
add(13, 'Hplus', 'multi', () => {
  const acids = ['HCl', 'HNO3', 'H2SO4', 'HBr'], other = ['NaOH', 'NaHCO3', 'NaCl', 'KOH', 'Ba(OH)2', 'K2SO4'];
  return { type: 'multi', need: 2, prompt: 'Выберите два вещества, которые при диссоциации образуют в качестве катионов только ионы водорода.',
    options: [...sample(acids, 2).map(f => ({ t: F(f), ok: true })), ...sample(other, 3).map(f => ({ t: F(f), ok: false }))],
    explain: 'Только кислоты дают единственный катион — {H^+}. Щёлочи дают {OH^-}, соли — катионы металла.' };
});

// ——— задание 14: ионные уравнения ———
const ionGroups = {};
for (const [pair, net] of B.IONIC) (ionGroups[net] ||= []).push(pair);
Object.entries(ionGroups).forEach(([net, list], i) => add(14, i, 'choice', () => {
  const others = Object.entries(ionGroups).filter(([n]) => n !== net);
  if (Math.random() < 0.6) return { type: 'choice', prompt: `Сокращённое ионное уравнение ${tx2(net)} соответствует взаимодействию`,
    options: [{ t: tx2(pick(list)), ok: true }, ...sample(others, 3).map(([n, l]) => ({ t: tx2(pick(l)), ok: false, why: `этой паре соответствует ${n}` }))],
    explain: `${tx2(list[0])}: ${tx2(net)}. ${B.IONIC.length ? 'В ионном виде пишем только растворимые сильные электролиты.' : ''}` };
  const pr = pick(list);
  return { type: 'choice', prompt: `Какое сокращённое ионное уравнение соответствует взаимодействию ${tx2(pr)}?`,
    options: [{ t: tx2(net), ok: true }, ...sample(others, 3).map(([n]) => ({ t: tx2(n), ok: false }))],
    explain: `Осадки, газы, вода и нерастворимые вещества пишем молекулами: ${tx2(net)}.` };
}));

// ——— задание 15: окислитель и восстановитель ———
const eqText = (r, withK = true) => r.eq.map(([k, f]) => (withK && k > 1 ? k : '') + f).join(' + ') + (r.note ? ` (${r.note})` : '') + ' → ' + r.pr.map(([k, f]) => (withK && k > 1 ? k : '') + f).join(' + ');
B.REDOX.forEach((r, i) => add(15, i, 'choice', () => {
  const species = uniq([...r.eq, ...r.pr].map(x => x[1]));
  const v = pick(['ox', 'red', 'change']);
  if (v === 'change') {
    const [, el, a, b] = pick([r.ox, r.red]);
    const opts = uniq([`от ${sgn(a)} до ${sgn(b)}`, `от ${sgn(b)} до ${sgn(a)}`, `от 0 до ${sgn(b === 0 ? a : b)}`, `от ${sgn(a)} до 0`, `от ${sgn(a)} до ${sgn(-b || 2)}`]).slice(0, 4);
    return { type: 'choice', prompt: `В реакции ${tx2(eqText(r))} степень окисления элемента ${el} изменяется`, options: opts.map((t, j) => ({ t, ok: j === 0 })),
      explain: `${el}: ${sgn(a)} → ${sgn(b)}. ${b > a ? 'Степень окисления растёт — это восстановитель.' : 'Степень окисления уменьшается — это окислитель.'}` };
  }
  const who = v === 'ox' ? r.ox : r.red;
  const wrong = species.filter(s => s !== who[0]);
  return { type: 'choice', prompt: `В реакции ${tx2(eqText(r))} ${v === 'ox' ? 'окислителем' : 'восстановителем'} является`,
    options: [{ t: F(who[0]), ok: true }, ...sample(wrong, Math.min(3, wrong.length)).map(s => ({ t: F(s), ok: false }))],
    explain: `${F(r.red[0])}: ${r.red[1]} ${sgn(r.red[2])} → ${sgn(r.red[3])} (отдаёт электроны — восстановитель). ${F(r.ox[0])}: ${r.ox[1]} ${sgn(r.ox[2])} → ${sgn(r.ox[3])} (принимает — окислитель).` };
}));

// ——— задания 16 и 19: суждения «А и Б» ———
const AB = ['верно только А', 'верно только Б', 'верны оба суждения', 'оба суждения неверны'];
for (const task of [16, 19]) B.STATEMENTS.filter(s => s[2] === task).forEach(([text, ok], i, list) => add(task, i, 'choice', () => {
  const other = pick(list.filter(s => s[0] !== text));
  const [A, Bs] = Math.random() < 0.5 ? [[text, ok], other] : [other, [text, ok]];
  const right = A[1] && Bs[1] ? 2 : A[1] ? 0 : Bs[1] ? 1 : 3;
  return { type: 'choice', fixed: true, prompt: `Верны ли суждения${task === 16 ? ' о правилах безопасной работы в лаборатории' : ''}?`,
    sub: [`А. ${tx2(A[0])}`, `Б. ${tx2(Bs[0])}`], options: AB.map((t, j) => ({ t, ok: j === right })),
    explain: `А — ${A[1] ? 'верно' : 'неверно'}. Б — ${Bs[1] ? 'верно' : 'неверно'}.` };
}));

// ——— задание 17: признаки реакций ———
B.SIGN_RX.forEach(([pair, sign], i) => add(17, i, 'match', () => {
  const others = shuffle(B.SIGN_RX.filter(([, s]) => s !== sign));
  const chosen = [[pair, sign]];
  for (const o of others) if (chosen.length < 3 && !chosen.some(c => c[1] === o[1])) chosen.push(o);
  const extra = pick(Object.keys(B.SIGNS).filter(k => !chosen.some(c => c[1] === k)));
  const right = shuffle([...chosen.map(c => c[1]), extra]);
  return { type: 'match', prompt: 'Установите соответствие между реагирующими веществами и признаком их взаимодействия.',
    left: shuffle(chosen).map(([p, s]) => ({ t: tx2(p), a: right.indexOf(s) })), right: right.map(k => B.SIGNS[k]),
    explain: chosen.map(([p, s]) => `${tx2(p)}: ${B.SIGNS[s]}`).join('; ') + '.' };
}));

// ——— задание 18: массовая доля ———
const W_LIST = [['NH4NO3', 'N'], ['H2SO4', 'S'], ['CaCO3', 'Ca'], ['Fe2O3', 'Fe'], ['CuSO4', 'Cu'], ['NaCl', 'Na'], ['KNO3', 'N'], ['CO(NH2)2', 'N'], ['Ca3(PO4)2', 'P'],
  ['H2O', 'H'], ['NaOH', 'O'], ['MgO', 'Mg'], ['SO3', 'O'], ['Al2O3', 'Al'], ['CH4', 'C'], ['KCl', 'K'], ['(NH4)2SO4', 'N'], ['NaHCO3', 'C']];
const NAME18 = { 'NH4NO3': 'аммиачной селитре', 'CO(NH2)2': 'мочевине', 'Ca3(PO4)2': 'фосфате кальция', 'CaCO3': 'мраморе (CaCO3)', 'NaHCO3': 'питьевой соде', 'KCl': 'хлориде калия (удобрение)', '(NH4)2SO4': 'сульфате аммония' };
W_LIST.forEach(([f, el]) => add(18, f, 'number', () => {
  const n = parseFormula(f)[el], mr = M(f), w = n * EL[el].A / mr * 100;
  return { type: 'number', prompt: `Вычислите массовую долю (в %) элемента ${el} в ${NAME18[f] || 'веществе'} ${F(f)}. Ответ округлите до целых.`,
    answer: Math.round(w), tol: 0.6, unit: '%',
    explain: `Mr(${F(f)}) = ${num(mr)}; ω(${el}) = ${n} · ${EL[el].A} / ${num(mr)} · 100 % ≈ ${num(w)} % → ${Math.round(w)} %.` };
}));
const SOLN = [['поваренной соли', 'NaCl', 'Физраствор'], ['сахара', null, 'Сироп'], ['глюкозы', null, 'Раствор для капельницы'], ['уксусной кислоты', null, 'Столовый уксус'], ['пероксида водорода', null, 'Аптечный раствор']];
SOLN.forEach(([what, , label], i) => add(18, 'sol' + i, 'number', () => {
  const m = pick([50, 80, 100, 150, 200, 250, 300, 400, 500]), w = pick([0.9, 2, 3, 5, 6, 9, 10, 15, 20]);
  const ans = Math.round(m * w / 100 * 10) / 10;
  return { type: 'number', prompt: `${label}: ${m} г раствора с массовой долей ${what} ${num(w)} %. Сколько граммов ${what} в нём? Ответ запишите с точностью до десятых.`,
    answer: ans, tol: 0.06, unit: 'г', explain: `m(в-ва) = m(р-ра) · ω = ${m} · ${num(w / 100, 3)} = ${num(ans)} г.` };
}));

// ——— задание 20: электронный баланс ———
const DIAT = ['O2', 'Cl2', 'N2', 'H2', 'I2', 'Br2'];
const atomsIn = (r, el) => [...r.eq, ...r.pr].some(([, f]) => f === el + '2' && DIAT.includes(f)) ? 2 : 1;
B.REDOX.filter(r => r.eq.length === 2 && [...r.eq, ...r.pr].some(([k]) => k > 1)).forEach((r, i) => add(20, eqText(r, false), 'steps', () => {
  const all = [...r.eq, ...r.pr];
  const eRed = Math.abs(r.red[3] - r.red[2]) * atomsIn(r, r.red[1]), eOx = Math.abs(r.ox[3] - r.ox[2]) * atomsIn(r, r.ox[1]);
  const species = uniq(all.map(x => x[1]));
  const elOpts = (who, other) => uniq([`${who[1]}: ${sgn(who[2])} → ${sgn(who[3])}`, `${who[1]}: ${sgn(who[3])} → ${sgn(who[2])}`, `${other[1]}: ${sgn(other[2])} → ${sgn(other[3])}`, `${who[1]}: ${sgn(who[2])} → 0`]);
  return { type: 'steps', prompt: `Расставьте коэффициенты методом электронного баланса: ${tx2(eqText(r, false))}`, parts: [
    { type: 'choice', prompt: 'Какой элемент ОТДАЁТ электроны (окисляется)?', options: elOpts(r.red, r.ox).map((t, j) => ({ t, ok: j === 0 })),
      explain: `${r.red[1]}: ${sgn(r.red[2])} → ${sgn(r.red[3])}, степень окисления растёт.` },
    { type: 'choice', prompt: 'Какой элемент ПРИНИМАЕТ электроны (восстанавливается)?', options: elOpts(r.ox, r.red).map((t, j) => ({ t, ok: j === 0 })),
      explain: `${r.ox[1]}: ${sgn(r.ox[2])} → ${sgn(r.ox[3])}, степень окисления уменьшается.` },
    { type: 'number', prompt: `Сколько электронов отдаёт ${atomsIn(r, r.red[1]) === 2 ? 'молекула' : 'атом'} ${r.red[1]}${atomsIn(r, r.red[1]) === 2 ? ' (два атома)' : ''}?`, answer: eRed, tol: 0, unit: 'e',
      explain: `|${sgn(r.red[3])} − (${sgn(r.red[2])})|${atomsIn(r, r.red[1]) === 2 ? ' × 2 атома' : ''} = ${eRed}.` },
    { type: 'number', prompt: `Сколько электронов принимает ${atomsIn(r, r.ox[1]) === 2 ? 'молекула' : 'атом'} ${r.ox[1]}${atomsIn(r, r.ox[1]) === 2 ? ' (два атома)' : ''}?`, answer: eOx, tol: 0, unit: 'e',
      explain: `|${sgn(r.ox[3])} − (${sgn(r.ox[2])})|${atomsIn(r, r.ox[1]) === 2 ? ' × 2 атома' : ''} = ${eOx}.` },
    { type: 'coef', prompt: 'Теперь расставьте коэффициенты (1 тоже впишите).', left: r.eq.map(x => x[1]), right: r.pr.map(x => x[1]), note: r.note,
      answer: all.map(x => x[0]), explain: `Ответ: ${tx2(eqText(r))}.` },
    { type: 'match', prompt: 'Укажите окислитель и восстановитель.', left: [{ t: 'Окислитель', a: species.indexOf(r.ox[0]) }, { t: 'Восстановитель', a: species.indexOf(r.red[0]) }],
      right: species.map(F), explain: `Окислитель — ${F(r.ox[0])} (${r.ox[1]} ${sgn(r.ox[2])}), восстановитель — ${F(r.red[0])} (${r.red[1]} ${sgn(r.red[2])}).` },
  ] };
}, 180));

// ——— задание 21: цепочки ———
B.CHAINS.forEach((c, i) => add(21, c.s.join('>'), 'steps', () => ({
  type: 'steps', prompt: `Дана схема превращений: ${c.s.map(F).join(' → ')}. Подберите реагент для каждой стадии.`,
  parts: c.steps.map(([r, wrong, eq], j) => ({ type: 'choice', prompt: `Стадия ${j + 1}: ${F(c.s[j])} → ${F(c.s[j + 1])}. Что нужно?`,
    options: [{ t: tx2(r), ok: true }, ...wrong.map(w => ({ t: tx2(w), ok: false }))], explain: `Уравнение: ${tx2(eq)}` })),
}), 150));

// ——— задание 22: расчётная задача ———
B.CALC.forEach((c, i) => add(22, c.given + '>' + c.prod, 'number', () => {
  const Mg = M(c.given), Mp = M(c.prod);
  for (let tries = 0; tries < 500; tries++) {
    const n = pick([0.02, 0.04, 0.05, 0.08, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5]);
    const mSub = Math.round(n * Mg * 1000) / 1000;
    const w = pick([2, 4, 5, 8, 10, 12, 15, 16, 20, 25]);
    const mSol = mSub * 100 / w;
    if (Math.abs(mSol * 10 - Math.round(mSol * 10)) > 1e-6 || mSol > 800 || mSol < 20) continue;
    const nP = n * c.k[1] / c.k[0];
    const ans = c.gas ? nP * 22.4 : nP * Mp;
    const r1 = Math.round(ans * 100) / 100;
    return { type: 'number', task22: true, prompt: `К ${num(mSol)} г раствора ${F(c.given)} с массовой долей ${w} % добавили избыток ${F(c.excess)}. Вычислите ${c.what}.`,
      answer: r1, tol: Math.max(0.051, r1 * 0.005), unit: c.gas ? 'л' : 'г',
      steps: [
        { label: `m(${F(c.given)}) = m(р-ра) · ω`, answer: mSub, unit: 'г' },
        { label: `n(${F(c.given)}) = m / M, M = ${num(Mg)} г/моль`, answer: n, unit: 'моль' },
        { label: `n(${F(c.prod)}) по уравнению (${c.k[0]} : ${c.k[1]})`, answer: nP, unit: 'моль' },
      ],
      explain: `${tx2(c.eq)}. m(${F(c.given)}) = ${num(mSol)} · ${num(w / 100, 2)} = ${num(mSub, 3)} г; n = ${num(mSub, 3)} / ${num(Mg)} = ${num(n, 3)} моль; n(${F(c.prod)}) = ${num(nP, 3)} моль; ` +
        (c.gas ? `V = ${num(nP, 3)} · 22,4 = ${num(r1, 2)} л.` : `m = ${num(nP, 3)} · ${num(Mp)} = ${num(r1, 2)} г.`) };
  }
}, 180));

// ——— задание 23: эксперимент ———
B.EXPERIMENTS.forEach((x, i) => add(23, i, 'steps', () => {
  const signKeys = Object.keys(B.SIGNS);
  const parts = [{ type: 'multi', need: 2, prompt: `${x.task} Выберите два нужных реактива.`, options: x.reagents.map(r => ({ t: tx2(r), ok: x.pick.includes(r) })),
    explain: `Нужны ${x.pick.map(tx2).join(' и ')}.` }];
  x.rx.forEach(([eq, sign, net], j) => {
    parts.push({ type: 'choice', prompt: `Опыт ${j + 1}: ${tx2(eq)}. Что вы увидите?`, options: [{ t: B.SIGNS[sign], ok: true }, ...sample(signKeys.filter(k => k !== sign), 3).map(k => ({ t: B.SIGNS[k], ok: false }))],
      explain: `Признак: ${B.SIGNS[sign]}.` });
    if (!net.startsWith('—')) {
      const otherNets = sample(uniq([...B.IONIC.map(r => r[1]), ...B.EXPERIMENTS.flatMap(e => e.rx.map(r => r[2]))]).filter(n => n !== net && !n.startsWith('—')), 3);
      parts.push({ type: 'choice', prompt: `Опыт ${j + 1}: сокращённое ионное уравнение?`, options: [{ t: tx2(net), ok: true }, ...otherNets.map(n => ({ t: tx2(n), ok: false }))], explain: tx2(net) });
    }
  });
  return { type: 'steps', prompt: x.task, parts };
}, 200));

export const ITEMS = items;
export const byTask = t => items.filter(i => i.task === t);
export { tx2 };
