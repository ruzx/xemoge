// Генераторы заданий 1–23 в формате демоверсии ОГЭ 2027. Карточка (item): id, номер задания, темы (tags) и make(o),
// который собирает вариант задания. Внутри withSeed(…) результат всегда один и тот же — так устроены домашние ссылки.
// o.focus — тема-элемент (например, 'carbon'): по возможности вещества берутся из неё; o.alone — задание 19 показано без 18.
//
// Что возвращает make():
//   text — условие; list — нумерованный список; left/right + headL/headR — соответствие; post — «Запишите номера…»;
//   answer — правильный ответ строкой, как в бланке № 1; ordered — важен ли порядок цифр; cells — сколько клеток;
//   part 2: sol — образец решения, crit — за что дают баллы, guide — то же задание по шагам.
import { ELEMENTS, EL, mainGroup, ROMAN, shells, HIGH_OXIDE, M, parseFormula } from './chem.js';
import * as B from './bank.js';
import { CONTEXTS, EL_GEN } from './contexts.js';
import { themesOf, themesOfAll } from './themes.js';
import { NAMES, nameOf, gen, ins } from './names.js';
import { split, cat, ani, strong, exchange, observe, sol } from './ions.js';
import { shuffle, pick, sample, rnd } from '../core/dom.js';

export const PTS = { 1: 1, 2: 1, 3: 1, 4: 2, 5: 1, 6: 1, 7: 1, 8: 1, 9: 2, 10: 2, 11: 1, 12: 2, 13: 1, 14: 1, 15: 1, 16: 1, 17: 2, 18: 1, 19: 1, 20: 3, 21: 3, 22: 3, 23: 5 };
const SECS = { 1: 45, 2: 40, 3: 40, 4: 70, 5: 35, 6: 60, 7: 40, 8: 45, 9: 70, 10: 80, 11: 45, 12: 60, 13: 40, 14: 50, 15: 40, 16: 50, 17: 70, 18: 60, 19: 60, 20: 180, 21: 180, 22: 200, 23: 240 };
const F = s => `{${s}}`;
export const tx2 = s => String(s).replace(/((?:\([A-Z][A-Za-z0-9]*\)\d*)?[A-Z][A-Za-z0-9()[\]^+·-]*)/g, m => F(m));   // формулы в строке → {формула}
const sgn = n => n > 0 ? '+' + n : n < 0 ? '–' + Math.abs(n) : '0';
export const num = (x, d = 1) => String(Math.round(x * 10 ** d + 1e-7) / 10 ** d).replace('.', ',');
const uniq = a => [...new Set(a)];
const andRu = s => tx2(s.split(' + ').join(', ').replace(/, ([^,]*)$/, ' и $1'));
const POST2 = 'Запишите номера выбранных ответов.', POSTT = 'Запишите в таблицу выбранные цифры под соответствующими буквами.';
const MATCH = 'к каждой позиции, обозначенной буквой, подберите соответствующую позицию, обозначенную цифрой.';

const items = [];
function add(task, id, keys, make) {
  const it = { id: `t${task}:${id}`, task, tags: Array.isArray(keys) ? keys : [], secs: SECS[task],
    make: (o = {}) => { const s = make(o); return s && { task, id: it.id, pts: PTS[task], ...s }; } };
  items.push(it);
}
/** n штук из списка; если задана тема — сначала подходящие к ней */
function prefer(list, of, focus, n, min = n) {
  const a = shuffle(list); if (!focus) return a.slice(0, n);
  const hit = a.filter(x => themesOfAll([of(x)].flat()).includes(focus)).slice(0, min);
  return shuffle([...hit, ...a.filter(x => !hit.includes(x)).slice(0, n - hit.length)]);
}
/** «выберите два»: opts = [[текст, верно?], …] */
function two(text, opts, explain, extra) {
  const list = shuffle(opts);
  return { text, list: list.map(o => o[0]), post: POST2, cells: 2, answer: list.map((o, i) => o[1] ? i + 1 : '').join(''), explain, ...extra };
}
/** соответствие: rows = [[слева, ключ], …], right = [[ключ, текст], …] */
function match(text, headL, headR, rows, right, explain, extra) {
  return { text: `${text}: ${MATCH}`, headL, headR, left: rows.map(r => r[0]), right: right.map(r => r[1]), post: POSTT, cells: rows.length, ordered: true,
    letters: ['А', 'Б', 'В'].slice(0, rows.length), answer: rows.map(r => right.findIndex(x => x[0] === r[1]) + 1).join(''), explain, ...extra };
}

// ——— 1. Элемент или простое вещество ———
for (const [s, [about, el, sub]] of Object.entries(B.ABOUT)) for (const k of ['e', 's']) add(1, `${s}:${k}`, themesOf(s === 'O' || s === 'N' ? s + '2' : s), () => {
  const yes = sample(k === 'e' ? el : sub, 2), no = sample(k === 'e' ? sub : el, 3);
  return two(`Выберите два высказывания, в которых говорится ${about} как о ${k === 'e' ? 'химическом элементе' : 'простом веществе'}.`, [...yes.map(t => [t, 1]), ...no.map(t => [t, 0])],
    k === 'e' ? 'Элемент – это вид атомов: состав веществ, массовая доля, степень окисления, строение атома. Остальные высказывания описывают свойства, получение или применение самого вещества.'
      : 'Простое вещество можно взять в руки или собрать в сосуд: у него есть цвет, температура плавления, его получают и оно реагирует. Состав, массовая доля, строение атома – это об элементе.');
});

// ——— 2. Строение атома ———
const light = ELEMENTS.filter(e => e.z <= 20);
const grp = e => e.type === 'g' ? 8 : mainGroup(e);
const ASK2 = [
  ['номер периода (X), в котором данный химический элемент расположен в Периодической системе Д.И. Менделеева, и величину заряда ядра (Y) его атома', e => [e.period, e.z], 'X', 'Номер периода', 'Заряд ядра'],
  ['номер периода (X) и номер группы (Y), в которых данный химический элемент расположен в Периодической системе Д.И. Менделеева', e => [e.period, grp(e)], 'X', 'Номер периода', 'Номер группы'],
  ['величину заряда ядра (X) атома химического элемента, модель которого изображена на рисунке, и номер группы (Y), в которой этот элемент расположен в Периодической системе Д.И. Менделеева', e => [e.z, grp(e)], 'Y', 'Заряд ядра', 'Номер группы'],
  ['число электронных слоёв (X) в атоме и общее число электронов (Y) в нём', e => [shells(e.z).length, e.z], 'X', 'Число электронных слоёв', 'Число электронов'],
  ['порядковый номер (X) химического элемента в Периодической системе Д.И. Менделеева и число электронов во внешнем слое (Y) его атома', e => [e.z, shells(e.z).at(-1)], 'Y', 'Порядковый номер', 'Число внешних электронов'],
];
light.forEach(e => add(2, e.s, themesOf(['O', 'N', 'F', 'Cl'].includes(e.s) ? e.s + '2' : e.s), () => {
  const [t, f, one, lx, ly] = pick(ASK2.slice(0, e.type === 'g' || e.s === 'H' ? 1 : 5)), [x, y] = f(e), sh = shells(e.z);
  return { text: 'На приведённом рисунке изображена модель атома химического элемента.', pic: sh, text2: `Запишите в таблицу ${t}. (Для записи ответа используйте арабские цифры.)`,
    letters: ['X', 'Y'], fields: [String(x), String(y)], cells: String(x).length + String(y).length, ordered: true, answer: `${x}${y}`, one, labels: [lx, ly],
    explain: `Точек-электронов на рисунке ${e.z}, значит, заряд ядра +${e.z}: это ${e.name}. Слоёв ${sh.length} – ${e.period}-й период; во внешнем слое ${sh.at(-1)} – ${e.s === 'He' ? 'это благородный газ, VIII группа' : ROMAN[grp(e)] + ' группа'}.` };
}));

// ——— 3. Ряды элементов ———
const G = { 1: ['Li', 'Na', 'K', 'Rb'], 2: ['Be', 'Mg', 'Ca', 'Sr', 'Ba'], 4: ['C', 'Si', 'Ge'], 5: ['N', 'P', 'As'], 6: ['O', 'S', 'Se'], 7: ['F', 'Cl', 'Br', 'I'] };
const P2 = ['Li', 'Be', 'B', 'C', 'N', 'O', 'F'], P3 = ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl'];
// свойство: [растёт, убывает, направление: +1 растёт вниз по группе и влево по периоду, ряды]
const PROPS3 = {
  r: ['увеличения радиуса их атомов', 'уменьшения радиуса их атомов', 1, { p2: P2, p3: P3, g1: G[1], g2: G[2], g4: G[4], g5: G[5], g6: G[6], g7: G[7] }],
  en: ['увеличения их электроотрицательности', 'уменьшения их электроотрицательности', -1, { p2: P2, p3: P3, g4: G[4].slice(0, 2).concat('Pb').slice(0, 2), g5: G[5], g6: G[6], g7: G[7] }],
  m: ['усиления металлических свойств образуемых ими простых веществ', 'ослабления металлических свойств образуемых ими простых веществ', 1, { p3: ['Na', 'Mg', 'Al'], g1: G[1], g2: G[2] }],
  nm: ['усиления неметаллических свойств образуемых ими простых веществ', 'ослабления неметаллических свойств образуемых ими простых веществ', -1, { p2: ['B', 'C', 'N', 'O', 'F'], p3: ['Si', 'P', 'S', 'Cl'], g5: G[5], g6: G[6], g7: G[7] }],
  ox: ['усиления кислотных свойств их высших оксидов', 'ослабления кислотных свойств их высших оксидов', -1, { p3: ['Al', 'Si', 'P', 'S', 'Cl'], p2: ['B', 'C', 'N'], g5: G[5] }],
  bas: ['усиления основных свойств их высших оксидов', 'ослабления основных свойств их высших оксидов', 1, { p3: ['Na', 'Mg', 'Al'], g1: G[1], g2: G[2] }],
};
for (const [pk, [up, down, dir, rows]] of Object.entries(PROPS3)) for (const [sid, els] of Object.entries(rows)) {
  if (els.length < 3) continue;
  const key = x => ['O', 'N', 'F', 'Cl', 'Br', 'I'].includes(x) ? x + '2' : x;
  add(3, `${sid}:${pk}`, themesOfAll(els.map(key)), ({ focus }) => {
    let three; for (let i = 0; i < 40; i++) { three = shuffle(prefer(els, key, focus, 3, 1)).map(s => EL[s]); const a = three.map(e => e.z); if (!(a[0] < a[1] && a[1] < a[2])) break; }
    const grow = rnd() < 0.6, k = e => (sid[0] === 'g' ? e.z : -e.z) * dir * (grow ? 1 : -1), right = [...three].sort((a, b) => k(a) - k(b));
    return { text: 'Расположите химические элементы –', inline: three.map(e => e.name), text2: `в порядке ${grow ? up : down}.`, post: 'Запишите указанные номера элементов в соответствующем порядке.',
      cells: 3, arrows: true, ordered: true, answer: right.map(e => three.indexOf(e) + 1).join(''),
      explain: `${sid[0] === 'g' ? 'Элементы одной группы: сверху вниз радиус атома и металлические свойства растут, электроотрицательность и неметаллические свойства уменьшаются.' : 'Элементы одного периода: слева направо радиус атома и металлические свойства уменьшаются, электроотрицательность, неметаллические свойства и кислотные свойства высших оксидов растут.'} Порядок: ${right.map(e => e.s).join(' → ')}.` };
  });
}

// ——— 4. Степени окисления ———
for (const [el, all] of Object.entries(B.OX)) add(4, el, themesOf({ O: 'O2', N: 'N2', Cl: 'Cl2', Br: 'Br2', I: 'I2' }[el] || el), () => {
  const ions = all.filter(x => x[0].includes('^')), mol = all.filter(x => !x[0].includes('^'));
  const useIons = uniq(ions.map(x => x[1])).length >= 3 && rnd() < 0.3, list = useIons ? ions : mol;
  let rows; for (let i = 0; i < 60; i++) { rows = sample(list, 3); const u = uniq(rows.map(x => x[1])).length; if (u === 3 || (u === 2 && i > 5 && rnd() < 0.4)) break; }
  const vals = uniq(rows.map(x => x[1])), more = shuffle(uniq([...all.map(x => x[1]), 2, 3, 4, 5, 6, -1, -2, -3, 1, 7]).filter(v => !vals.includes(v)));
  const right = shuffle([...vals, ...more.slice(0, 4 - vals.length)]);
  return match(`Установите соответствие между ${useIons ? 'ионом' : 'веществом'} и степенью окисления ${B.OX_NAME[el]} в данном ${useIons ? 'ионе' : 'веществе'}`, useIons ? 'ИОН' : 'ВЕЩЕСТВО', `СТЕПЕНЬ ОКИСЛЕНИЯ ${B.OX_NAME[el].toUpperCase()}`,
    rows.map(([f, v]) => [F(f), v]), right.map(v => [v, sgn(v)]), rows.map(([f, v]) => `${F(f)}: ${sgn(v)}`).join('; ') + '. Сумма степеней окисления равна нулю в веществе и заряду – в ионе.');
});

// ——— 5. Связь и решётка ———
const bondF = x => x[0].split(' ')[0];
const need5 = (col, key, text, name) => {
  const Y = B.BONDS.filter(x => x[col] === key);
  add(5, (col === 1 ? 'b' : 'l') + key, themesOfAll(Y.map(bondF)), ({ focus }) => {
    const yes = prefer(Y, bondF, focus, 2, 1), no = prefer(B.BONDS.filter(x => x[col] !== key), bondF, focus, 3, 2);
    return two(text, [...yes.map(x => [tx2(x[0]), 1]), ...no.map(x => [tx2(x[0]), 0])], [...yes, ...no].map(x => `${tx2(x[0])} – ${name(x)}`).join('; ') + '.');
  });
};
for (const k of 'ipnm') need5(1, k, `Из предложенного перечня выберите два вещества ${B.BOND_NAME[k][1]}.`, x => B.BOND_NAME[x[1]][0] + ' связь');
for (const k of ['I', 'A', 'M', 'Me']) need5(2, k, `Из предложенного перечня выберите два вещества, которые имеют ${B.LATTICE_NAME[k][1]} кристаллическую решётку.`, x => B.LATTICE_NAME[x[2]][0] + ' решётка');

// ——— 6. Характеристика двух элементов ———
const main6 = ELEMENTS.filter(e => e.z >= 3 && e.z <= 20 && e.type !== 'g' && e.s !== 'B');
const LAY = { 2: 'двух', 3: 'трёх', 4: 'четырёх' }, OUT = ['', 'один электрон', 'два электрона', 'три электрона', 'четыре электрона', 'пять электронов', 'шесть электронов', 'семь электронов'];
const HYD = { 4: 'RH4', 5: 'RH3', 6: 'H2R', 7: 'HR' }, GAS = ['N', 'O', 'F', 'Cl'];
function statements6(a, b) {
  const S = [], g = x => mainGroup(x), put = (k, t, f) => S.push([k, t, f]);
  for (const n of uniq([a.period, b.period])) put('lay', `Электроны в атоме расположены на ${LAY[n]} электронных слоях.`, e => e.period === n);
  for (const n of uniq([g(a), g(b)])) put('out', `Во внешнем электронном слое атома ${n === 1 ? 'находится' : 'находятся'} ${OUT[n]}.`.replace('находятся пять', 'находится пять').replace('находятся шесть', 'находится шесть').replace('находятся семь', 'находится семь'), e => g(e) === n);
  put('met', 'Является металлом.', e => e.type === 'm'); put('met', 'Является неметаллом.', e => e.type === 'n');
  put('st', 'Соответствующее простое вещество при обычных условиях является газом.', e => GAS.includes(e.s));
  put('st', 'Соответствующее простое вещество при обычных условиях является жидкостью.', () => false);
  put('dia', 'Соответствующее простое вещество состоит из двухатомных молекул.', e => GAS.includes(e.s));
  put('hyd', 'Химический элемент образует летучее водородное соединение.', e => e.type === 'n');
  if (![a, b].some(e => 'OF'.includes(e.s))) for (const n of uniq([g(a), g(b)])) { put('max', `Высшая степень окисления этого элемента равна +${n}.`, e => g(e) === n); put('oxi', `Высший оксид этого элемента имеет общую формулу ${F(HIGH_OXIDE[n])}.`, e => g(e) === n); }
  for (const n of uniq([g(a), g(b)]).filter(n => n >= 4)) put('hyd', `Летучее водородное соединение имеет общую формулу ${F(HYD[n])}.`, e => e.type === 'n' && g(e) === n);
  for (const x of [a, b]) put('z', `Заряд ядра атома равен +${x.z}.`, e => e.z === x.z);
  const near = main6.filter(r => r !== a && r !== b && [a, b].every(e => e.period === r.period || g(e) === g(r)));
  for (const r of near) { put('rad', `Радиус атома больше, чем у ${gen(r.name)}.`, e => e.period === r.period ? e.z < r.z : e.z > r.z); put('en', `Электроотрицательность меньше, чем у ${gen(r.name)}.`, e => e.period === r.period ? e.z < r.z : e.z > r.z); }
  return S;
}
const oneEach = (list, n, used) => { const out = []; for (const s of shuffle(list)) if (out.length < n && !used.has(s[0])) { used.add(s[0]); out.push(s); } return out; };
for (const a of main6) for (const b of main6) if (a.z < b.z && (a.period === b.period || mainGroup(a) === mainGroup(b))) add(6, a.s + b.s, themesOfAll([a, b].map(e => ['O', 'N', 'F', 'Cl'].includes(e.s) ? e.s + '2' : e.s)), () => {
  for (let i = 0; i < 80; i++) {
    const [x, y] = rnd() < 0.5 ? [a, b] : [b, a], both = rnd() < 0.4, S = statements6(a, b), ok = s => both ? s[2](x) && s[2](y) : s[2](x) && !s[2](y);
    const used = new Set(), yes = oneEach(S.filter(ok), 2, used), no = oneEach(S.filter(s => !ok(s)), 3, used);
    if (yes.length < 2 || no.length < 3) continue;
    const d = e => `${e.s}: ${e.period}-й период, ${ROMAN[mainGroup(e)]} группа, ${e.type === 'm' ? 'металл' : 'неметалл'}, заряд ядра +${e.z}`;
    return two(both ? `Какие два утверждения являются верными для характеристики как ${gen(x.name)}, так и ${gen(y.name)}?` : `Какие два утверждения являются верными для характеристики ${gen(x.name)} и [[неверными]] для характеристики ${gen(y.name)}?`,
      [...yes.map(s => [s[1], 1]), ...no.map(s => [s[1], 0])], `${d(x)}. ${d(y)}.`);
  }
});

// ——— 7. Классы веществ ———
B.CLASS_PAIRS.forEach(([ka, kb]) => {
  const LS = k => B.CLASSES[k][3];
  add(7, `${ka}+${kb}`, themesOfAll([...LS(ka), ...LS(kb)]), ({ focus }) => {
    // «соль» без уточнения спрашивается, если рядом нет других солей (как в демоверсии)
    const [a, b] = rnd() < 0.5 ? [ka, kb] : [kb, ka], plain = !(a.toLowerCase().includes('salt') && b.toLowerCase().includes('salt')) && rnd() < 0.6;
    const isS = k => k === 'salt' || k === 'acidSalt', word = (k, c) => plain && isS(k) ? ['соль', 'соль', 'соли'][c] : B.CLASSES[k][c];
    const other = Object.keys(B.CLASSES).filter(k => k !== a && k !== b && !(plain && isS(k) && (isS(a) || isS(b))));
    const fa = prefer(LS(a), x => x, focus, 1)[0], fb = prefer(LS(b), x => x, focus, 1)[0], used = new Set(), no = [];
    for (const f of prefer(other.flatMap(LS), x => x, focus, 60, 60)) { const k = other.find(k => LS(k).includes(f)); if (no.length < 3 && !used.has(k)) { used.add(k); no.push(f); } }
    const list = shuffle([fa, fb, ...no]), cls = f => Object.values(B.CLASSES).find(c => c[3].includes(f))[0];
    return { text: `Из предложенного перечня веществ выберите ${word(a, 1)} и ${word(b, 1)}.`, list: list.map(F), post: `Запишите в поле ответа сначала номер ${word(a, 2)}, а затем номер ${word(b, 2)}.`, cells: 2, ordered: true,
      roles: [word(a, 0), word(b, 0)], answer: `${list.indexOf(fa) + 1}${list.indexOf(fb) + 1}`, explain: list.map(f => `${F(f)} – ${cls(f)}`).join('; ') + '.' };
  });
});

// ——— 8 и 10. С чем реагирует вещество ———
const REL = {};
for (const [x, [, y, n]] of Object.entries(B.REACTS)) for (const [l, v] of [[y, 1], [n, 0]]) for (const f of l.split(' ')) { (REL[x] ||= {})[f] = v; (REL[f] ||= {})[x] = v; }
export { REL };
const DIL = { H2SO4: 'разбавленной серной кислотой', HNO3: 'разбавленной азотной кислотой', H2S: 'сероводородом', C: 'углеродом' };
for (const [x, [cls]] of Object.entries(B.REACTS)) add(8, x, themesOf(x), ({ focus }) => {
  const Y = Object.keys(REL[x]).filter(f => REL[x][f] === 1), N = Object.keys(REL[x]).filter(f => REL[x][f] === 0);
  const neg = Y.length >= 3 && N.length >= 2 && rnd() < 0.5, [yes, no] = neg ? [N, Y] : [Y, N];
  const a = prefer(yes, f => f, focus, 2, 1), b = prefer(no, f => f, focus, 3, 1), who = DIL[x] || ins(nameOf(x));
  const re = neg ? b : a, non = neg ? a : b, sWho = /^(с|з|ш)[^аеиоуыэюя]/.test(who) ? 'со' : 'с';
  return two(neg ? `Какие два из перечисленных веществ [[не реагируют]] ${sWho} ${who}?` : `Какие два из перечисленных веществ вступают в реакцию ${sWho} ${who}?`, [...a.map(f => [F(f), 1]), ...b.map(f => [F(f), 0])],
    `${F(x)} – ${cls}. Реагирует: ${re.map(F).join(', ')}. Не реагирует: ${non.map(F).join(', ')}.`);
});
const T10 = 'Установите соответствие между веществом и реагентами, с каждым из которых это вещество может вступать в реакцию';
for (const x0 of Object.keys(B.REACTS)) add(10, x0, themesOf(x0), ({ focus }) => {
  const all = Object.keys(B.REACTS), non = (x, r) => r === x || REL[x][r] === 0;
  const pairsOf = l => l.flatMap((a, i) => l.slice(i + 1).map(b => [a, b]));
  for (let t = 0; t < 3000; t++) {
    const xs = shuffle([x0, ...prefer(all.filter(x => x !== x0), x => x, t < 200 ? focus : null, 2, 1)]);
    // набор подходит веществу, если оно реагирует с обоими реагентами; остальным веществам — точно не подходит
    const sets = xs.map((x, i) => { const c = pairsOf(Object.keys(REL[x]).filter(r => REL[x][r] === 1)).filter(s => xs.every((z, j) => j === i || s.some(r => non(z, r)))); return c.length ? pick(c) : null; });
    const rest = pairsOf(uniq(xs.flatMap(x => Object.keys(REL[x])))).filter(s => xs.every(z => s.some(r => non(z, r))));
    if (sets.includes(null) || !rest.length) continue;
    sets.push(pick(rest));
    if (uniq(sets.map(s => [...s].sort().join())).length < 4) continue;
    const o = shuffle([0, 1, 2, 3]);
    return match(T10, 'ВЕЩЕСТВО', 'РЕАГЕНТЫ', xs.map((x, i) => [F(x), i]), o.map(j => [j, sets[j].map(F).join(', ')]), xs.map((x, i) => `${F(x)} (${B.REACTS[x][0]}) реагирует с ${sets[i].map(F).join(' и ')}`).join('; ') + '.');
  }
});

// ——— 9. Продукты реакций ———
for (const [k, rx, fakes] of B.RX_GROUPS) add(9, k, themesOfAll(rx.flatMap(r => r[0].replace(/\(.*?[а-я].*?\)/g, '').split(' + ').map(s => s.trim()).slice(0, 1))), () => {
  let rows; do rows = sample(rx, 3); while (uniq(rows.map(r => r[1])).length < 3);
  const extra = shuffle(uniq([...rx.map(r => r[1]), ...fakes]).filter(p => !rows.some(r => r[1] === p))).slice(0, 2);
  return match('Установите соответствие между реагирующими веществами и продуктом(-ами) их взаимодействия', 'РЕАГИРУЮЩИЕ ВЕЩЕСТВА', 'ПРОДУКТ(Ы) ВЗАИМОДЕЙСТВИЯ',
    rows.map(r => [andRu(r[0]), r[1]]), shuffle([...rows.map(r => r[1]), ...extra]).map(p => [p, andRu(p)]), rows.map(r => `${tx2(r[0])} → ${tx2(r[1])}`).join('; ') + '.');
});

// ——— 11. Типы реакций ———
const WHY11 = { r: 'ОВР', c: 'соединение', s: 'замещение', x: 'обмен' };
B.PAIRS.forEach((p, i) => add(11, i, themesOfAll(p[1].split(' ')), ({ focus }) => {
  const q = p[3] && rnd() < 0.6 ? 'r' : p[2], has = x => q === 'r' ? !!x[3] : x[2] === q, of = x => x[1].split(' ');
  const yes = [p, prefer(B.PAIRS.filter(x => x !== p && has(x)), of, focus, 1)[0]], no = prefer(B.PAIRS.filter(x => !has(x)), of, focus, 3, 2);
  return two(`Из предложенного перечня выберите две пары веществ, между которыми ${B.RTYPE[q]}.`, [...yes.map(x => [x[0], 1]), ...no.map(x => [x[0], 0])],
    [...yes, ...no].map(x => `${x[0]} – ${WHY11[x[2]]}${x[3] ? ', ОВР' : ''}`).join('; ') + '.' + (q === 'r' ? ' Если реагирует или образуется простое вещество, реакция почти всегда окислительно-восстановительная.' : ''));
}));

// ——— 12. Признаки реакций ———
const SP = B.SIGN_PAIRS.map(([a, b]) => ({ a, b, s: observe(a, b) }));
const clash = (x, y) => x === y || [['cream', 'yellow'], ['cream', 'white'], ['gasNH3', 'gasSO2']].some(c => c.includes(x) && c.includes(y));
SP.forEach(p => add(12, `${p.a}+${p.b}`, themesOfAll([p.a, p.b]), ({ focus }) => {
  const rows = [p];
  for (const q of prefer(SP, x => [x.a, x.b], focus, SP.length, 12).sort((x, y) => focus ? themesOfAll([y.a, y.b]).includes(focus) - themesOfAll([x.a, x.b]).includes(focus) : 0))
    if (rows.length < 3 && !rows.some(r => r === q || (r.s !== q.s && clash(r.s, q.s)) || (r.s === q.s && rows.length === 1))) rows.push(q);
  const keys = uniq(rows.map(r => r.s));
  for (const k of shuffle(['gas', 'gasSmell', 'gasNH3', 'white', 'yellow', 'blue', 'brown', 'green', 'black', 'dissolve', 'none'])) if (keys.length < 4 && !keys.some(x => clash(x, k))) keys.push(k);
  return match('Установите соответствие между реагирующими веществами и признаком протекающей между ними реакции', 'РЕАГИРУЮЩИЕ ВЕЩЕСТВА', 'ПРИЗНАК РЕАКЦИИ',
    shuffle(rows).map(r => [`${F(r.a)} и ${F(r.b)}`, r.s]), shuffle(keys).map(k => [k, B.SIGNS[k]]), rows.map(r => { const e = exchange(r.a, r.b); return e?.mol ? tx2(e.mol) + ' – ' + B.SIGNS[r.s] : `${F(r.a)} и ${F(r.b)} – ${B.SIGNS[r.s]}`; }).join('; ') + '.');
}));

// ——— 13. Диссоциация ———
for (const f of B.DISS) add(13, f, themesOf(f), () => {
  const s = split(f), c = cat(s), a = ani(s), split3 = rnd() < 0.5 ? [2, 3] : [3, 2];
  const take = (n, k) => shuffle([n, ...shuffle([1, 2, 3, 4].filter(x => x !== n)).slice(0, k - 1)]);
  const list = [...take(s.cn, split3[0]).map(n => [n, c, n === s.cn]), ...take(s.an, split3[1]).map(n => [n, a, n === s.an])];
  return { text: `Укажите, какие ионы и в каком количестве образуются в растворе при полной диссоциации 1 моль ${gen(nameOf(f))}.`, list: list.map(([n, i]) => `${n} моль ${F(i)}`), post: POST2, cells: 2,
    answer: list.map((x, i) => x[2] ? i + 1 : '').join(''), explain: `${F(f)} = ${s.cn > 1 ? s.cn : ''}${F(c)} + ${s.an > 1 ? s.an : ''}${F(a)}.` };
});

// ——— 14. Ионные уравнения ———
const terms = side => side.split(' + ').sort((x, y) => { const r = t => /\+$/.test(t) ? 1 : /-$/.test(t) ? 2 : 0; return r(x) - r(y) || (x < y ? -1 : 1); }).join(' + ');
export const niceNet = net => { const [l, r] = net.split(' = '); return `${terms(l)} = ${terms(r)}`; };
const POOL14 = [...B.DISS, 'HCl', 'HNO3', 'HBr', 'NaOH', 'KOH', 'LiOH', 'NaCl', 'KCl', 'KBr', 'KI', 'NaBr', 'KNO3', 'NaNO3', 'AgNO3', 'CuSO4', 'MgSO4', 'ZnSO4', 'FeSO4', 'FeCl2', 'NH4Cl', 'NH4NO3', 'NaHCO3', 'KHCO3', 'NaI', 'CaCO3', 'BaCO3', 'MgCO3', 'BaSO4', 'AgCl', 'Cu(OH)2', 'Mg(OH)2', 'Fe(OH)3',
  'BaO', 'CaO', 'CuO', 'MgO', 'Ag', 'Cu', 'Ba', 'Ca', 'Fe', 'S', 'C', 'Cl2', 'CO2', 'SO2', 'SO3', 'SiO2', 'NH3', 'H2S', 'Al2O3', 'Fe2O3', 'P2O5'].filter((f, i, a) => a.indexOf(f) === i && NAMES[f]);
const el1 = f => Object.keys(parseFormula(f)).filter(e => e !== 'O' && e !== 'H');
function conflicts(a, b, net) {      // может ли эта пара дать то же ионное уравнение?
  if (!split(a) || !split(b)) return false;
  const e = exchange(a, b); if (e === 'none') return false;
  return e ? niceNet(e.net) === net : net.split(' = ')[0].split(' + ').every(t => { const i = t.replace(/^\d+/, ''); return [a, b].some(f => { const s = split(f); return cat(s) === i || ani(s) === i; }); });
}
const seen14 = new Set();
B.ION_PAIRS.forEach(([a0, b0]) => {
  const net = niceNet(exchange(a0, b0).net); if (seen14.has(net)) return; seen14.add(net);
  const pairs = []; for (let i = 0; i < POOL14.length; i++) for (let j = i + 1; j < POOL14.length; j++) { const e = split(POOL14[i]) && split(POOL14[j]) && exchange(POOL14[i], POOL14[j]); if (e?.net && niceNet(e.net) === net) pairs.push([POOL14[i], POOL14[j]]); }
  add(14, net.replace(/\s/g, ''), themesOfAll([a0, b0]), () => {
    const pr = pick(pairs), els = pr.flatMap(el1);
    const pool = shuffle(POOL14.filter(f => !pr.includes(f))).sort((x, y) => el1(y).some(e => els.includes(e)) - el1(x).some(e => els.includes(e)));
    const list = [...pr]; let rel = 0;
    for (const f of pool) { const r = el1(f).some(e => els.includes(e)); if (list.length < 6 && !(r && rel >= 3) && !list.some(x => conflicts(x, f, net))) { list.push(f); if (r) rel++; } }
    const e = exchange(...pr);
    return two(`Из предложенного перечня выберите два вещества, взаимодействию которых ${pr.every(strong) ? 'в растворе ' : ''}соответствует сокращённое ионное уравнение реакции`, list.map(f => [nameOf(f), pr.includes(f)]),
      `${tx2(e.mol)}. Сильные растворимые электролиты пишем в виде ионов, остальные вещества – молекулами.`, { eq: tx2(net) });
  });
});

// ——— 15. Окисление и восстановление ———
const HALF = Object.entries(B.HALF).flatMap(([el, s]) => s.split(' ').map(h => { const [a, b] = h.split('>'), v = x => +x.split('^')[1]; return { el, t: `${F(a)} → ${F(b)}`, up: v(b) > v(a) }; }));
for (const el of Object.keys(B.HALF)) { const key = { O: 'O2', N: 'N2', Cl: 'Cl2', Br: 'Br2', I: 'I2' }[el] || el; add(15, el, themesOf(key), ({ focus }) => {
  let rows; for (let i = 0; i < 50; i++) { rows = shuffle([pick(HALF.filter(h => h.el === el)), ...prefer(HALF.filter(h => h.el !== el), h => ['C', 'Si', 'S', 'P'].includes(h.el) ? h.el : h.el + '2', focus, 2, 1)]); if (rows[1].el !== rows[2].el && rows[0].el !== rows[1].el && rows[0].el !== rows[2].el && uniq(rows.map(r => r.up)).length === 2) break; }
  return match('Установите соответствие между схемой процесса, происходящего в окислительно-восстановительной реакции, и названием этого процесса', 'СХЕМА ПРОЦЕССА', 'НАЗВАНИЕ ПРОЦЕССА',
    rows.map(r => [r.t, r.up ? 1 : 0]), [[1, 'окисление'], [0, 'восстановление']], 'Степень окисления повышается – атом отдаёт электроны, это окисление. Понижается – атом принимает электроны, это восстановление.');
}); }

// ——— 16. Суждения ———
const T16 = { l: 'о правилах работы с веществами и оборудованием в школьной лаборатории', h: 'о свойствах, применении веществ и их влиянии на человека и окружающую среду' };
B.STATEMENTS.forEach((s, i) => add(16, 's' + i, s[3] ? themesOf(s[3]) : [], ({ focus }) => {
  let list; for (let k = 0; k < 60; k++) { list = shuffle([s, ...prefer(B.STATEMENTS.filter(x => x !== s && x[2] === s[2]), x => x[3] || 'Au', focus, 3, 2)]); const n = list.filter(x => x[1]).length; if (n >= 1 && n <= 3) break; }
  const bad = list.filter(x => !x[1]);
  return { text: `Из перечисленных суждений ${T16[s[2]]} выберите верное(-ые) суждение(-я).`, list: list.map(x => tx2(x[0]).replace(/\{([А-Яа-я])/g, '$1')), post: 'Запишите в поле ответа номер(а) верного(-ых) суждения(-й).', line: true, cells: 4, any: true,
    answer: list.map((x, j) => x[1] ? j + 1 : '').join(''), explain: 'Неверно: ' + bad.map(x => `«${x[0].replace(/\.$/, '')}»`).join('; ') + '.' };
}));

// ——— 17. Как различить вещества ———
export const seeIt = (f, r) => observe(f, r);
const told = {};
export const canTell = (p, r) => { const k = p + '|' + r; if (k in told) return told[k]; const a = observe(p[0], r), b = observe(p[1], r); return told[k] = a === null || b === null || p.includes(r) ? null : a !== b; };
const st = f => ['фенолфталеин', 'лакмус', 'метилоранж', 'Cu', 'Zn'].includes(f) ? tx2(f) : strong(f) ? `${F(f)} (р-р)` : F(f);
B.DIST_PAIRS.forEach(p0 => add(17, p0.join('|'), themesOfAll(p0), ({ focus }) => {
  let ps, R = [];
  for (let t = 0; t < 4000; t++) {
    if (t % 25 === 0 || R.length < 4) { ps = shuffle([p0, ...prefer(B.DIST_PAIRS.filter(p => p !== p0), p => p, t < 1500 ? focus : null, 2, 1)]); R = B.DIST_REAGENTS.filter(r => ps.every(p => canTell(p, r) !== null)); if (R.length < 4) continue; }
    const rs = sample(R, 4), ok = ps.map(p => { const c = rs.map(r => canTell(p, r)); return c.includes(null) || c.filter(Boolean).length !== 1 ? -1 : c.indexOf(true); });
    if (ok.includes(-1) || (uniq(ok).length < 2)) continue;
    const sg = (f, r) => { const o = observe(f, r); return o === 'none' ? 'без видимых изменений' : B.SIGNS[o]; };
    return match('Установите соответствие между двумя веществами и реактивом, с помощью которого можно различить эти вещества', 'ВЕЩЕСТВА', 'РЕАКТИВ',
      ps.map((p, i) => [p.map(st).join(' и '), ok[i]]), rs.map((r, i) => [i, st(r)]), ps.map((p, i) => `${tx2(rs[ok[i]])}: с ${F(p[0])} – ${sg(p[0], rs[ok[i]])}, с ${F(p[1])} – ${sg(p[1], rs[ok[i]])}`).join('; ') + '.');
  }
}));

// ——— 18 и 19. Расчёты с общим текстом ———
const comma = s => s.replace(/(\d)\.(\d)/g, '$1,$2');
CONTEXTS.forEach(c => {
  const Mr = M(c.f), k = parseFormula(c.f)[c.el], raw = k * EL[c.el].A / Mr * 100, w = Math.round(raw), id = c.id || c.f, tags = themesOf(c.f.split('·')[0]);
  const params = () => { for (let i = 0; i < 60; i++) { const p = c.p.map(pick), v = c.a(p, w) * 10 ** c.d, fr = v % 1; if (Math.abs(fr - 0.5) > 0.02 && v >= 5) return p; } return c.p.map(l => l[0]); };
  const wLine = `ω(${c.el}) = ${k} · ${num(EL[c.el].A)} : ${num(Mr)} · 100 % = ${num(raw, 2)} % ≈ ${w} %`;
  add(18, id, tags, () => { const p = params();
    return { context: comma(c.text(p)), text: `Вычислите в процентах массовую долю ${EL_GEN[c.el]} в ${c.name}. Запишите число с точностью до целых.`, number: true, line: true, cells: 2, ordered: true, unit: '%', answer: String(w), explain: wLine + '.' }; });
  add(19, id, tags, ({ alone }) => { const p = params(), v = c.a(p, w), ans = num(v, c.d);
    return { context: comma(c.text(p)), given: alone ? `В задании 18 определено: массовая доля ${EL_GEN[c.el]} в ${c.name} равна ${w} %.` : null, text: c.q(p), number: true, line: true, cells: ans.length, ordered: true, unit: c.u, answer: ans,
      explain: `Используем ω(${c.el}) = ${w} % из задания 18: масса элемента = масса вещества · ω, масса вещества = масса элемента : ω. Получаем ${num(v, c.d + 1) === ans ? '' : num(v, c.d + 1) + ' ≈ '}${ans} ${c.u}.` }; });
});

// ——— 20. Электронный баланс ———
export const parseEq = eq => eq.split(' = ').map(s => s.split(' + ').map(t => { const m = t.match(/^(\d*)(.*)$/); return [+(m[1] || 1), m[2]]; }));
const DIA = ['O', 'Cl', 'N', 'H', 'I', 'Br'], ox = n => n > 0 ? '+' + n : n < 0 ? '-' + -n : '0';
export function half(r, eq) {
  const [f, el, a0, b0] = r.split(':'), a = +a0, b = +b0, has2 = eq.flat().some(([, x]) => x === el + '2') && DIA.includes(el) && (a === 0 || b === 0), n = has2 ? 2 : 1, e = Math.abs(b - a) * n;
  const side = v => has2 ? (v === 0 ? `${el}2^0` : `2${el}^${ox(v)}`) : `${el}^${ox(v)}`;
  return { f, el, a, b, n, e, text: `${tx2(side(a))} ${b > a ? '–' : '+'} ${e === 1 ? '' : e}ē → ${tx2(side(b))}` };
}
const gcd = (a, b) => b ? gcd(b, a % b) : a;
B.REDOX.forEach(([eq, rr, oo]) => {
  const [L, R] = parseEq(eq), red = half(rr, [L, R]), oxi = half(oo, [L, R]), g = gcd(red.e, oxi.e), all = [...L, ...R];
  const scheme = `${L.map(x => F(x[1])).join(' + ')} → ${R.map(x => F(x[1])).join(' + ')}`;
  add(20, scheme.replace(/[{}\s]/g, ''), themesOfAll([red.f, oxi.f]), () => {
    const sp = uniq(all.map(x => x[1])), opt = (w, o) => uniq([`${w.el}: ${sgn(w.a)} → ${sgn(w.b)}`, `${w.el}: ${sgn(w.b)} → ${sgn(w.a)}`, `${o.el}: ${sgn(o.a)} → ${sgn(o.b)}`]);
    const ch = (prompt, w, o, explain) => ({ type: 'choice', prompt, options: opt(w, o).map((t, i) => ({ t, ok: i === 0 })), explain });
    const en = (w, verb) => ({ type: 'number', prompt: `Сколько электронов ${verb} ${w.n === 2 ? 'два атома' : 'атом'} ${w.el}?`, answer: w.e, tol: 0, unit: 'ē', explain: `${w.text}.` });
    return { open: true, text: 'Для предложенной схемы реакции', eq: scheme, todo: ['запишите уравнения процессов окисления и восстановления, составьте электронный баланс;', 'на основании электронного баланса определите коэффициенты и запишите молекулярное уравнение реакции;', 'запишите в отдельной строчке(-ах) формулы вещества/частицы окислителя и восстановителя; укажите, какое(-ая) из этих веществ/частиц является окислителем, а какое(-ая) – восстановителем.'],
      sol: ['1) Электронный баланс:', `${oxi.e / g} | ${red.text} (окисление)`, `${red.e / g} | ${oxi.text} (восстановление)`, `2) Уравнение реакции: ${tx2(eq)}`, `3) Восстановитель – ${F(red.f)} (${red.el} ${sgn(red.a)}), окислитель – ${F(oxi.f)} (${oxi.el} ${sgn(oxi.a)}).`],
      crit: ['составлен электронный баланс', 'правильно записано уравнение реакции с коэффициентами', 'указаны окислитель и восстановитель'],
      guide: { type: 'steps', prompt: `Составьте электронный баланс и уравнение реакции: ${scheme}`, parts: [
        ch('Какой элемент отдаёт электроны (окисляется)?', red, oxi, `${red.text}: степень окисления повышается.`), ch('Какой элемент принимает электроны (восстанавливается)?', oxi, red, `${oxi.text}: степень окисления понижается.`), en(red, 'отдаёт'), en(oxi, 'принимает'),
        { type: 'coef', prompt: 'Расставьте коэффициенты (1 тоже впишите).', left: L.map(x => x[1]), right: R.map(x => x[1]), answer: all.map(x => x[0]), explain: `${tx2(eq)}.` },
        { type: 'match', prompt: 'Укажите окислитель и восстановитель.', left: [{ t: 'Окислитель', a: sp.indexOf(oxi.f) }, { t: 'Восстановитель', a: sp.indexOf(red.f) }], right: sp.map(F), explain: `Окислитель – ${F(oxi.f)}, восстановитель – ${F(red.f)}.` }] } };
  });
});

// ——— 21. Цепочки превращений ———
B.CHAINS.forEach(([s, ...st3]) => {
  const v = s.split(' '), steps = st3.map(x => x.split('|'));
  add(21, v.join('>'), themesOfAll(v), () => {
    const xi = pick([1, 2]), shown = v.map((f, i) => i === xi ? 'X' : F(f)).join(' → ');
    return { open: true, text: 'Дана схема превращений:', eq: shown, text2: 'Напишите молекулярные уравнения реакций, с помощью которых можно осуществить указанные превращения.',
      sol: [`X – ${F(v[xi])}. Возможный вариант решения:`, ...steps.map((q, i) => `${i + 1}) ${tx2(q[2])}`)], note: 'Подойдут и другие реагенты, если реакция возможна и коэффициенты верны.',
      crit: ['правильно записано первое уравнение', 'правильно записано второе уравнение', 'правильно записано третье уравнение'],
      guide: { type: 'steps', prompt: `Схема превращений: ${v.map(F).join(' → ')}. Подберите реагент для каждой стадии.`, parts: steps.map(([r, wr, q], j) => ({ type: 'choice', prompt: `Стадия ${j + 1}: ${F(v[j])} → ${F(v[j + 1])}. Что нужно?`, options: shuffle([{ t: tx2(r), ok: true }, ...wr.split(';').map(w => ({ t: tx2(w), ok: false }))]), explain: `Уравнение: ${tx2(q)}` })) } };
  });
});

// ——— 22. Расчётная задача ———
const sln = f => /кислота$/.test(nameOf(f)) ? gen(nameOf(f)) : 'раствора ' + gen(nameOf(f));
const GASES = ['CO2', 'H2S', 'SO2', 'NH3'];
B.CALC.forEach(([a, b, pr]) => {
  const e = exchange(a, b), k1 = e.lhs.find(x => x[1] === a)[0], k2 = e.rhs.find(x => x[1] === pr)[0], gas = GASES.includes(pr), Ma = M(a), Mp = M(pr), heat = pr === 'NH3';
  add(22, `${a}+${b}`, themesOfAll([a, pr]), () => {
    for (let t = 0; t < 2000; t++) {
      const n = pick([0.02, 0.04, 0.05, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5]), m = n * Ma, w = pick([2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 15, 16, 20]), ms = m * 100 / w, np = n * k2 / k1, res = gas ? np * 22.4 : np * Mp;
      if (Math.abs(ms * 2 - Math.round(ms * 2)) > 1e-6 || ms < 30 || ms > 600 || Math.abs(res * 100 - Math.round(res * 100)) > 1e-6) continue;
      const back = rnd() < 0.35, R2 = num(res, 2), unit = gas ? 'л' : 'г', act = `добавили избыток ${sln(b)}${heat ? ' и нагрели' : ''}`, tail = 'В ответе запишите уравнение реакции, о которой идёт речь в условии задачи, и приведите все необходимые вычисления (указывайте единицы измерения искомых физических величин).';
      const q = back ? `К ${num(ms)} г ${sln(a)} ${act}. ${gas ? `В результате реакции выделился газ объёмом ${R2} л (н.у.)` : `В результате реакции выпал осадок массой ${R2} г`}. Определите массовую долю ${gen(nameOf(a))} в исходном растворе.`
        : `К ${num(ms)} г раствора с массовой долей ${gen(nameOf(a))} ${w} % ${act}. ${gas ? 'Определите объём (н.у.) выделившегося газа.' : 'Определите массу выпавшего осадка.'}`;
      const l1 = `m(${F(a)}) = ${num(ms)} · ${num(w / 100, 2)} = ${num(m, 2)} г`, l2 = `n(${F(a)}) = ${num(m, 2)} : ${num(Ma)} = ${num(n, 3)} моль`, l3 = `по уравнению реакции n(${F(pr)}) = ${k1 === k2 ? '' : k1 === 1 ? k2 : `${k2}/${k1} `}n(${F(a)}) = ${num(np, 3)} моль`;
      const b1 = gas ? `n(${F(pr)}) = ${R2} : 22,4 = ${num(np, 3)} моль` : `n(${F(pr)}) = ${R2} : ${num(Mp)} = ${num(np, 3)} моль`;
      return { open: true, text: q, text2: tail,
        sol: ['1) Составлено уравнение реакции:', tx2(e.mol), ...(back ? ['2) Рассчитано количество вещества продукта реакции:', b1, '3) Определена массовая доля вещества в исходном растворе:', `по уравнению реакции n(${F(a)}) = ${num(n, 3)} моль`, `m(${F(a)}) = ${num(n, 3)} · ${num(Ma)} = ${num(m, 2)} г`, `ω(${F(a)}) = ${num(m, 2)} : ${num(ms)} · 100 % = ${w} %`]
          : ['2) Рассчитана масса вещества, содержащегося в растворе:', l1, `3) ${gas ? 'Определён объём газа' : 'Определена масса осадка'}:`, l2, l3, gas ? `V(${F(pr)}) = ${num(np, 3)} · 22,4 = ${R2} л` : `m(${F(pr)}) = ${num(np, 3)} · ${num(Mp)} = ${R2} г`])],
        crit: ['записано уравнение реакции', 'правильно использованы величины из условия', 'логично и верно найдена искомая величина'], note: 'Если ошибка в коэффициентах привела к ошибке в расчётах, на экзамене снимают 1 балл.',
        guide: { type: 'number', prompt: q, answer: back ? w : +R2.replace(',', '.'), tol: back ? 0.3 : Math.max(0.051, res * 0.005), unit: back ? '%' : unit,
          steps: back ? [{ label: `n(${F(pr)}) = ${gas ? 'V : 22,4' : `m : M, M = ${num(Mp)} г/моль`}`, answer: np, unit: 'моль' }, { label: `n(${F(a)}) по уравнению (${k1} : ${k2})`, answer: n, unit: 'моль' }, { label: `m(${F(a)}) = n · M, M = ${num(Ma)} г/моль`, answer: m, unit: 'г' }]
            : [{ label: `m(${F(a)}) = m(р-ра) · ω`, answer: m, unit: 'г' }, { label: `n(${F(a)}) = m : M, M = ${num(Ma)} г/моль`, answer: n, unit: 'моль' }, { label: `n(${F(pr)}) по уравнению (${k1} : ${k2})`, answer: np, unit: 'моль' }],
          explain: `${tx2(e.mol)}. Ответ: ${back ? w + ' %' : R2 + ' ' + unit}.` } };
    }
  });
});

// ——— 23. Эксперимент: две склянки, три реактива ———
const H2O2_OK = ['NaOH', 'Na2SO4', 'NaCl', 'BaCl2', 'CaCl2', 'MgCl2', 'MgSO4', 'AlCl3', 'Na3PO4', 'HCl', 'H2SO4', 'NH4Cl', 'NaNO3', 'Na2CO3', 'Ba(NO3)2', 'Ca(NO3)2'];
const look = (f, r) => r === 'H2O2' ? (H2O2_OK.includes(f) ? 'none' : null) : (o => o === 'amph' ? null : o)(observe(f, r));
const EXP = new Map();
for (const kit of B.KITS) for (const x of kit) for (const y of kit) if (x < y && x !== 'H2O2' && y !== 'H2O2') {
  const rs = kit.filter(r => r !== x && r !== y), o = rs.map(r => [r, look(x, r), look(y, r)]).filter(a => a[1] !== null && a[2] !== null);
  const A = o.filter(a => a[1] !== 'none' && a[2] !== a[1]), Bb = o.filter(a => a[2] !== 'none' && a[2] !== a[1]), N = o.filter(a => a[1] === 'none' && a[2] === 'none');
  for (const a of A) for (const b of Bb) if (a !== b && exchange(x, a[0])?.net && exchange(y, b[0])?.net) for (const c of N) { const k = x + '|' + y, key = [a[0], b[0], c[0]].join(); if (!EXP.has(k)) EXP.set(k, new Map()); EXP.get(k).set(key, [a, b, c]); }
}
const seeTxt = k => k === 'none' ? 'видимых изменений нет' : B.SIGNS[k];
for (const [k, map] of EXP) add(23, k, themesOfAll(k.split('|')), ({ focus }) => {
  const [x, y] = k.split('|'), flip = rnd() < 0.5, [f1, f2] = flip ? [y, x] : [x, y];
  const [a, b, c] = prefer([...map.values()], v => [v[0][0], v[1][0]], focus, 1)[0], rs = shuffle([a, b, c]).map(r => r[0]), g = f => gen(nameOf(f));
  const e = [exchange(x, a[0]), exchange(y, b[0])], [e1, e2] = flip ? [e[1], e[0]] : e, o = r => flip ? [r[2], r[1]] : [r[1], r[2]];
  const [ra, rb] = flip ? [b, a] : [a, b], nets = shuffle(uniq(B.ION_PAIRS.map(p => niceNet(exchange(...p).net)))), wrong = n => nets.filter(z => z !== niceNet(n)).slice(0, 2);
  const signKeys = ['white', 'yellow', 'blue', 'brown', 'gas', 'gasNH3'], stp = (r, f, j, eq) => { const s = look(f, r[0]); return [
    { type: 'choice', prompt: `Что вы увидите, если к раствору ${F(f)} добавить ${F(r[0])}?`, options: shuffle([{ t: B.SIGNS[s], ok: true }, ...sample(signKeys.filter(z => z !== s && !clash(z, s)), 2).map(z => ({ t: B.SIGNS[z], ok: false }))]), explain: `${tx2(eq.mol)}` },
    { type: 'choice', prompt: `Сокращённое ионное уравнение этой реакции:`, options: shuffle([{ t: tx2(niceNet(eq.net)), ok: true }, ...wrong(eq.net).map(z => ({ t: tx2(z), ok: false }))]), explain: `Полное ионное: ${tx2(eq.full)}` }]; };
  return { open: true, text: `Для проведения эксперимента выданы склянки № 1 и № 2 с растворами ${g(f1)} и ${g(f2)}, а также растворы трёх реактивов: ${g(rs[0])}, ${g(rs[1])} и ${g(rs[2])}.`,
    todo: ['только из указанных в перечне трёх реактивов выберите два, которые необходимы для определения каждого вещества, находящегося в склянках № 1 и № 2;', 'составьте молекулярное, полное и сокращённое ионные уравнения реакции, которую планируете провести для определения вещества из склянки № 1;', 'составьте молекулярное, полное и сокращённое ионные уравнения реакции, которую планируете провести для определения вещества из склянки № 2;', 'для оформления хода эксперимента используйте предложенную ниже таблицу;', 'приступайте к выполнению эксперимента.'], table: true,
    sol: [`Реактивы: ${F(ra[0])} и ${F(rb[0])}.`, `Склянка № 1, ${F(f1)}:`, tx2(e1.mol), tx2(e1.full), tx2(niceNet(e1.net)), `Склянка № 2, ${F(f2)}:`, tx2(e2.mol), tx2(e2.full), tx2(niceNet(e2.net))],
    solTable: [[F(ra[0]), ...o(ra).map(seeTxt)], [F(rb[0]), ...o(rb).map(seeTxt)], ['ВЫВОД', F(f1), F(f2)]], note: `Реактив ${F(c[0])} не нужен: видимых признаков реакции с ним нет.`,
    crit: ['три уравнения реакции для вещества из склянки № 1', 'три уравнения реакции для вещества из склянки № 2', 'выбраны два подходящих реактива', 'в таблице верно записаны признаки реакций', 'сделан верный вывод о веществах в склянках'],
    guide: { type: 'steps', prompt: `В склянках № 1 и № 2 находятся растворы ${g(f1)} и ${g(f2)}. Реактивы: ${rs.map(F).join(', ')}.`, parts: [{ type: 'multi', need: 2, prompt: 'Какие два реактива нужны, чтобы определить вещества?', options: rs.map(r => ({ t: F(r), ok: r !== c[0] })), explain: `Нужны ${F(ra[0])} и ${F(rb[0])}.` }, ...stp(ra, f1, 1, e1), ...stp(rb, f2, 2, e2)] } };
});

export const ITEMS = items;
export const byTask = t => items.filter(i => i.task === t);
