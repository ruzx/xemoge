// Справочные таблицы в том виде, в каком их выдают на экзамене, и отдельно — то, что нужно помнить самому.
import { el, fh } from '../core/dom.js';
import { SOL_CAT, SOLUBILITY, SOL_LEGEND, ACT_ROW, PT, LANTH, ACTIN } from '../data/tables.js';
import { INDICATORS } from '../data/chem.js';
const h = (tag, cls, s) => { const e = el(tag, cls); e.innerHTML = s; return e; };
const cell = (x, cls = '') => !x ? '<td class="none"></td>' : `<td class="pt ${x.r ? 'side' : ''} ${cls}"><b>${x.s}</b><i>${x.z}</i><small>${x.m}</small><em>${x.n}</em></td>`;

export function periodic() {
  let s = '<caption>Периодическая система химических элементов Д.И. Менделеева</caption><tr><th rowspan="2">Периоды</th><th colspan="10">Группы элементов</th><th></th></tr><tr>';
  ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].forEach(g => { s += `<th>${g}</th>`; }); s += '<th colspan="3">VIII</th><th></th></tr>';
  const rows = {}; PT.forEach(r => { (rows[r[0]] ||= []).push(r); });
  for (const [per, rs] of Object.entries(rows)) rs.forEach(([, main, trio, noble], k) => {
    s += '<tr>' + (k ? '' : `<th rowspan="${rs.length}">${per}</th>`) + main.map(x => cell(x)).join('') + (trio || [null, null, null]).map(x => cell(x)).join('') + (noble ? cell(noble) : '<td class="none"></td>') + '</tr>';
  });
  const strip = (t, l) => `<tr><th colspan="12" class="strip">${t}</th></tr><tr><td colspan="12" class="series">${l.map(x => `<span><b>${x.s}</b> ${x.z}<small>${x.m}</small><em>${x.n}</em></span>`).join('')}</td></tr>`;
  return h('table', 'xt ptab', s + strip('* Лантаноиды', LANTH) + strip('** Актиноиды', ACTIN));
}
export function solubility() {
  let s = `<caption>Растворимость кислот, солей и оснований в воде</caption><tr><th></th>${SOL_CAT.map(c => `<th>${fh(c)}</th>`).join('')}</tr>`;
  for (const [a, row] of Object.entries(SOLUBILITY)) s += `<tr><th>${fh(a)}</th>${row.map(v => `<td class="s${{ 'Р': 'r', 'М': 'm', 'Н': 'n' }[v] || 'x'}">${v.trim()}</td>`).join('')}</tr>`;
  return h('table', 'xt stab', s);
}
export function activity() {
  const d = el('div', 'xt actrow'); d.append(el('p', 'cap', 'Электрохимический ряд напряжений металлов'), h('div', 'arow', ACT_ROW.map(m => `<span>${fh(m)}</span>`).join('')), el('p', 'alabel', 'активность металлов уменьшается →')); return d;
}
/** три таблицы, которые выдают вместе с вариантом */
export function tables() {
  return el('div', 'exam-tables', el('div', 'scroll', periodic()), el('div', 'scroll', solubility()), el('p', 'legend', SOL_LEGEND.join('; ') + '.'), el('div', 'scroll', activity()));
}
const COLORS = [['белый', 'AgCl (творожистый), BaSO4, CaCO3, BaCO3, Mg(OH)2, Al(OH)3, Zn(OH)2, H2SiO3 (студенистый)'], ['желтоватый', 'AgBr'], ['жёлтый', 'AgI, Ag3PO4'], ['голубой', 'Cu(OH)2'], ['бурый', 'Fe(OH)3'], ['серо-зелёный', 'Fe(OH)2'], ['чёрный', 'CuS, FeS, PbS, Ag2S']];
const GASES = [['CO2', 'без запаха, мутит известковую воду'], ['H2', 'без запаха, горит'], ['O2', 'без запаха, тлеющая лучинка вспыхивает'], ['NH3', 'резкий запах, влажный лакмус синеет'], ['H2S', 'запах тухлых яиц'], ['SO2', 'резкий запах горящей серы']];
export function viewRef() {
  const w = el('main', 'wrap wide');
  w.append(el('h1', null, 'Таблицы'), el('p', 'meta', 'Эти три таблицы выдают на экзамене вместе с вариантом. Привыкай пользоваться именно ими. На телефоне таблицу можно двигать в сторону.'), tables(),
    el('h2', null, 'Этого на экзамене не дают'), el('p', 'meta', 'Окраску индикаторов, осадков и свойства газов нужно помнить.'));
  const t = (cap, head, rows) => h('table', 'xt mem', `<caption>${cap}</caption>${head ? `<tr>${head.map(x => `<th>${x}</th>`).join('')}</tr>` : ''}${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}`);
  w.append(el('div', 'memgrid', el('div', 'scroll', t('Индикаторы', ['Индикатор', 'кислая среда', 'нейтральная', 'щелочная'], INDICATORS)), t('Осадки', null, COLORS.map(([c, f]) => [c, fh(f)])), t('Газы', null, GASES.map(([g, x]) => [fh(g), x]))));
  return w;
}
