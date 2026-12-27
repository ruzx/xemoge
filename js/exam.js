// Вид «как на ОГЭ»: задание в вёрстке КИМ, ответ в клеточках, бланк № 1, разлинованный бланк № 2 и самопроверка по критериям.
import { el, button, rich, fm } from './core/dom.js';
import { TOPIC } from './data/topics.js';
import { RUN, atomSVG } from './games.js';
import { sfx } from './sfx.js';

export const html = (tag, cls, s) => { const e = el(tag, cls); e.innerHTML = rich(s); return e; };
const LET = ['А', 'Б', 'В'];

// ——— поля ответа ———
/** клеточки: по одному символу, курсор сам идёт дальше; пробел в value = пустая клетка */
export function cells(n, { value = '', onInput = () => {}, sep, heads, label = 'ответ', re = /[^\d,\-–]/g } = {}) {
  const box = el('span', 'cells' + (heads ? ' heads' : '')), inps = [];
  const val = () => inps.map(i => i.value || ' ').join('').trimEnd();
  const fire = () => onInput(val());
  for (let k = 0; k < n; k++) {
    const i = el('input', 'cell'); i.inputMode = /,/.test(re.source) && n > 3 ? 'decimal' : 'numeric'; i.autocomplete = 'off'; i.setAttribute('aria-label', `${label}, ${heads ? heads[k] : 'клеточка ' + (k + 1)}`);
    i.value = (value[k] || '').trim();
    i.addEventListener('input', () => {
      const s = i.value.replace('.', ',').replace(re, '');
      if (s.length > 1) { [...s.slice(s.length > n - k ? -1 : 0)].forEach((c, j) => { if (inps[k + j]) inps[k + j].value = c; }); } else i.value = s;
      fire(); if (i.value) inps[Math.min(n - 1, k + Math.max(1, s.length))]?.focus();
    });
    i.addEventListener('keydown', e => {
      if (e.key === 'Backspace' && !i.value && k) { inps[k - 1].value = ''; inps[k - 1].focus(); fire(); e.preventDefault(); }
      if (e.key === 'ArrowLeft') inps[k - 1]?.focus(); if (e.key === 'ArrowRight') inps[k + 1]?.focus();
    });
    i.addEventListener('focus', () => i.select());
    inps.push(i);
    if (k && sep) box.append(el('span', 'sep', sep));
    box.append(heads ? el('label', 'hcell', el('b', null, heads[k]), i) : i);
  }
  box.set = v => inps.forEach((i, k) => { i.value = (v[k] || '').trim(); });
  box.lock = () => inps.forEach(i => { i.disabled = true; });
  return box;
}
function lineInput({ value = '', onInput, label }) {
  const i = el('input', 'line'); i.inputMode = 'decimal'; i.autocomplete = 'off'; i.value = value; i.maxLength = 8; i.setAttribute('aria-label', label);
  i.addEventListener('input', () => { i.value = i.value.replace('.', ',').replace(/[^\d,\-]/g, ''); onInput(i.value); });
  i.set = v => { i.value = v; }; i.lock = () => { i.disabled = true; };
  return i;
}
/** задание 2: два поля X и Y; одно из них всегда однозначное */
function xyInput(spec, { value = '', onInput, label }) {
  const two = value.includes('|') ? value.split('|') : spec.one === 'X' ? [value.slice(0, 1), value.slice(1)] : [value.slice(0, -1), value.slice(-1)];
  const box = el('span', 'cells heads'), inps = ['X', 'Y'].map((h, k) => {
    const i = el('input', 'cell xy'); i.inputMode = 'numeric'; i.maxLength = 2; i.autocomplete = 'off'; i.value = two[k] || ''; i.setAttribute('aria-label', `${label}, ${h}`);
    i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, ''); onInput(inps.map(x => x.value).join('|')); });
    box.append(el('label', 'hcell', el('b', null, h), i)); return i;
  });
  box.set = v => { const t = v.includes('|') ? v.split('|') : ['', '']; inps.forEach((i, k) => { i.value = t[k] || ''; }); };
  box.lock = () => inps.forEach(i => { i.disabled = true; });
  return box;
}
const PAL = ['₂', '₃', '₄', '⁺', '²⁺', '³⁺', '⁻', '²⁻', '³⁻', '→', '=', '·', 'ē'];
/** бланк № 2: лист в клетку, кнопки для индексов и зарядов */
function sheet2(spec, n, { value, onInput }) {
  const st = typeof value === 'object' && value ? value : { t: value || '', tab: [] };
  const box = el('div', 'sheet2'), ta = el('textarea', 'grid'); ta.rows = spec.table ? 9 : 8; ta.value = st.t; ta.spellcheck = false; ta.setAttribute('aria-label', `Развёрнутый ответ на задание ${n}`);
  ta.placeholder = `${n}. Запиши ответ здесь или на листе в клетку.`;
  const save = () => onInput({ ...st, t: ta.value }), grow = () => { ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight, 190) + 'px'; };
  ta.addEventListener('input', () => { st.t = ta.value; save(); grow(); }); setTimeout(() => { if (st.t) grow(); });
  const ins = c => { ta.setRangeText(c, ta.selectionStart, ta.selectionEnd, 'end'); st.t = ta.value; save(); ta.focus(); };
  const bar = el('div', 'palette', ...PAL.map(c => button(c, 'key', () => ins(c))), button('H2 → H₂', 'key wide', () => { ta.value = ta.value.replace(/([A-Za-zА-Яа-я)\]])(\d+)/g, (m, a, d) => /[A-Z)\]a-z]/.test(a) ? fm(a + d) : m); st.t = ta.value; save(); }));
  bar.lastChild.title = 'Превратить цифры в формулах в индексы';
  box.append(bar, ta);
  if (spec.table) {
    const t = el('table', 'etable'); t.innerHTML = '<caption>Таблица для записи результатов эксперимента</caption><tr><th rowspan="2">№ опыта</th><th rowspan="2">Реактив (формула или название)</th><th colspan="2">Наблюдаемые признаки реакции</th></tr><tr><th>Вещество из склянки № 1</th><th>Вещество из склянки № 2</th></tr>';
    ['1', '2', 'ВЫВОД'].forEach((h, r) => { const tr = el('tr', null, el('th', null, h)); for (let c = 0; c < 3; c++) { if (r === 2 && !c) { tr.firstChild.colSpan = 2; continue; } const i = el('textarea', 'tcell'); i.rows = 2; i.value = st.tab[r * 3 + c] || ''; i.setAttribute('aria-label', `${r === 2 ? 'Вывод' : 'Опыт ' + h}, ${['реактив', 'склянка № 1', 'склянка № 2'][c]}`); i.addEventListener('input', () => { st.tab[r * 3 + c] = i.value; save(); }); tr.append(el('td', null, i)); } t.append(tr); });
    box.append(el('div', 'scroll', t));
  }
  box.lock = () => box.querySelectorAll('textarea,button').forEach(x => { x.disabled = true; });
  return box;
}

// ——— задание в вёрстке КИМ ———
export const noteBox = (...ps) => el('div', 'note', ...ps.map(p => html('p', null, p)));
export const contextBox = s => el('div', 'ctx', html('p', null, s));
export function question(spec, n, { value = '', onInput = () => {}, noContext } = {}) {
  const b = el('div', 'ex-body'), node = el('section', 'exq', el('span', 'num', String(n)), b), label = `Ответ на задание ${n}`;
  if (spec.context && !noContext) b.append(contextBox(spec.context));
  if (spec.given) b.append(html('p', 'given', spec.given));
  b.append(html('p', null, spec.text));
  if (spec.pic) { const p = el('div', 'pic'); p.innerHTML = atomSVG(spec.pic); b.append(p); }
  if (spec.inline) b.append(el('p', 'inline', ...spec.inline.map((t, i) => el('span', null, `${i + 1}) ${t}`))));
  if (spec.eq) b.append(html('p', 'eq', spec.eq));
  if (spec.text2) b.append(html('p', null, spec.text2));
  if (spec.todo) b.append(el('ol', 'todo', ...spec.todo.map(t => el('li', null, html('span', null, t)))));
  if (spec.list) b.append(el('ol', 'alts', ...spec.list.map(t => el('li', null, html('span', null, t)))));
  if (spec.left) {
    const col = (h, l, f) => el('div', 'mcol', el('div', 'mh', h), ...l.map((t, i) => el('div', 'mi', el('span', 'mk', f(i)), html('span', null, t))));
    b.append(el('div', 'mtable', col(spec.headL, spec.left, i => LET[i] + ')'), col(spec.headR, spec.right, i => `${i + 1})`)));
  }
  if (spec.post) b.append(html('p', null, spec.post));
  let inp;
  if (spec.open) { inp = sheet2(spec, n, { value, onInput }); b.append(inp); }
  else {
    const o = { value, onInput, label };
    inp = spec.fields ? xyInput(spec, o) : spec.line ? lineInput(o) : cells(spec.cells, { ...o, sep: spec.arrows ? '→' : null, heads: spec.left ? spec.letters : null, re: /\D/g });
    b.append(el('div', 'ans', el('span', null, 'Ответ:'), inp, spec.unit ? el('span', null, spec.unit) : null));
  }
  return { node, body: b, input: inp };
}

// ——— проверка ———
const plain = v => String(v ?? '').replace(/[|\s]/g, '').replace('.', ',');
export const filled = (spec, v) => spec.open ? !!(v && (typeof v === 'string' ? v : v.t || (v.tab || []).some(Boolean))) : plain(v) !== '';
export function points(spec, value) {
  const v = plain(value), a = spec.answer; if (!v) return 0;
  if (spec.fields) return (value.includes('|') ? value === spec.fields.join('|') : v === a) ? spec.pts : 0;
  if (spec.number) return parseFloat(v.replace(',', '.')) === parseFloat(a.replace(',', '.')) ? spec.pts : 0;
  if (!spec.ordered) return [...v].sort().join('') === [...a].sort().join('') ? spec.pts : 0;
  if (v === a) return spec.pts;
  // 2-балльные: ошибка в одной позиции — 1 балл
  const raw = String(value).padEnd(a.length); return spec.pts === 2 && raw.length === a.length && [...a].filter((c, i) => c !== raw[i]).length === 1 ? 1 : 0;
}
const ball = n => `${n} ${n === 1 ? 'балл' : n > 1 && n < 5 ? 'балла' : 'баллов'}`;
export function verdict(spec, value, got, { rule = true } = {}) {
  const max = spec.pts, f = el('div', 'verdict ' + (got === max ? 'ok' : got ? 'part' : 'bad')); f.setAttribute('role', 'status');
  f.append(el('b', null, got === max ? '✓ Верно' : got ? 'Есть ошибка' : plain(value) ? '✗ Неверно' : 'Нет ответа'), el('span', 'pts', `${got} из ${ball(max)}`));
  if (got !== max) f.append(el('p', null, 'Правильный ответ: ', el('b', 'right', spec.fields ? `X = ${spec.fields[0]}, Y = ${spec.fields[1]}` : spec.answer + (spec.unit ? ' ' + spec.unit : ''))));
  if (spec.explain) f.append(html('p', null, spec.explain));
  if (rule && got !== max) f.append(ruleBox(spec.task));
  return f;
}
export function ruleBox(n) {
  const t = TOPIC[n], d = el('details', 'rule');
  d.append(el('summary', null, 'Как решать: ' + t.title.toLowerCase()), ...t.rule.map(r => html('p', null, r)), html('p', 'tip', t.tip)); return d;
}
export function solution(spec) {
  const s = el('div', 'solution', el('b', null, 'Образец решения'), ...spec.sol.map(x => html('p', null, x)));
  if (spec.solTable) { const t = el('table', 'etable'); t.innerHTML = '<tr><th>Реактив</th><th>Склянка № 1</th><th>Склянка № 2</th></tr>'; spec.solTable.forEach(r => { const tr = el('tr'); r.forEach(c => tr.append(html('td', null, c))); t.append(tr); }); s.append(el('div', 'scroll', t)); }
  if (spec.note) s.append(html('p', 'meta', spec.note));
  return s;
}
/** самопроверка части 2: отметить выполненные пункты критериев */
export function selfCheck(spec, state, onChange) {
  const box = el('fieldset', 'self', el('legend', null, 'Сравни со своим решением и отметь, что сделано верно')), out = el('b'), show = () => { out.textContent = `${state.filter(Boolean).length} из ${ball(spec.pts)}`; };
  spec.crit.forEach((c, i) => { const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!state[i]; cb.addEventListener('change', () => { state[i] = cb.checked; show(); onChange(state.filter(Boolean).length, state); }); box.append(el('label', null, cb, html('span', null, `${c} – 1 балл`))); });
  show(); box.append(el('p', null, 'Самооценка: ', out)); return box;
}

/** одно задание в тренировке: ответ → проверка → «Дальше» */
export function runExam(stage, spec, ctx) {
  return new Promise(resolve => {
    let value = ''; const paper = el('div', 'paper single'); stage.replaceChildren(paper);
    const q = question(spec, spec.task, { onInput: v => { value = v; ok.disabled = !filled(spec, v); } });
    const row = el('div', 'row'), done = (r, label = 'Дальше') => { const b = button(label, 'btn primary next', () => resolve(r)); stage.append(el('div', 'row', b)); b.focus({ preventScroll: true }); b.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    const ok = button(spec.open ? 'Сравнить с решением' : 'Проверить', 'btn primary', submit); ok.disabled = !spec.open;
    if (ctx.again) paper.append(el('p', 'meta', 'Это задание уже было сегодня. Попробуй ещё раз.'));
    paper.append(q.node); row.append(ok); stage.append(row); const help = ctx.help; ctx.submit = submit;
    if (help) { row.append(help.btn); q.body.append(help.box); } if (ctx.tables) row.append(ctx.tables);
    if (spec.open) row.append(button('Решать по шагам', 'btn', async () => { ctx.tools = el('div', 'qtools', ctx.tables); const r = await RUN[spec.guide.type](stage, spec.guide, ctx); resolve({ ...r, guided: true }); }));
    else { q.node.addEventListener('keydown', e => { if (e.key === 'Enter' && !ok.disabled && !row.hidden) submit(); }); setTimeout(() => { if (matchMedia('(pointer:fine)').matches) q.node.querySelector('.ans input')?.focus({ preventScroll: true }); }, 50); }
    function submit() {
      row.hidden = true; q.input.lock(); help?.lock();
      if (!spec.open) {
        const got = points(spec, value); q.body.append(verdict(spec, value, got)); sfx(got === spec.pts ? 'ok' : 'bad');
        return done({ correct: got === spec.pts, part: got / spec.pts, pts: got, conf: 2 });
      }
      let got = 0; q.body.append(solution(spec), selfCheck(spec, [], n => { got = n; }), ruleBox(spec.task));
      const b = button('Дальше', 'btn primary next', () => resolve({ correct: got === spec.pts, part: got / spec.pts, pts: got, conf: 2 })); stage.append(el('div', 'row', b));
      q.body.querySelector('.solution').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

// ——— бланк ответов № 1 ———
const ROW = 17;
/** rows: [{ n, spec, get(), set(v) }]; задания части 2 показаны серой строкой, как в настоящем бланке */
export function blank1(rows) {
  const b = el('div', 'blank'), grid = el('div', 'bgrid');
  b.append(el('i', 'mk1'), el('i', 'mk2'), el('div', 'bhead', el('span', null, 'ОСНОВНОЙ ГОСУДАРСТВЕННЫЙ ЭКЗАМЕН · тренировка'), el('b', null, 'БЛАНК ОТВЕТОВ № 1')),
    el('p', 'bnote', 'Чёрная гелевая или капиллярная ручка. Образец цифр: ', el('span', 'samples', ...'0123456789,'.split('').map(c => el('span', null, c)))),
    el('p', 'bsub', 'Результаты выполнения заданий с КРАТКИМ ОТВЕТОМ'), grid);
  for (const r of rows) {
    const row = el('div', 'brow', el('b', null, String(r.n)));
    if (r.spec.open) row.append(el('span', 'bopen', 'Задание выполняется на бланке ответов № 2'));
    else {
      const w = el('span', 'bcells'), i = el('input'); i.value = plain(r.get()); i.maxLength = ROW; i.inputMode = 'decimal'; i.autocomplete = 'off'; i.setAttribute('aria-label', `Бланк, задание ${r.n}`); i.disabled = !!r.locked;
      i.addEventListener('input', () => { i.value = i.value.replace('.', ',').replace(/[^\d,\-]/g, ''); r.set(i.value); }); w.append(i); row.append(w);
    }
    grid.append(row);
  }
  b.append(el('p', 'bnote', 'Каждый символ стоит в отдельной клеточке, начиная с первой. Без пробелов и единиц измерения. Ошибку в настоящем бланке не зачёркивают и не замазывают: верный ответ пишут внизу, в поле «Замена ошибочных ответов на задания с КРАТКИМ ОТВЕТОМ».'),
    el('div', 'bfix', ...Array.from({ length: 4 }, () => el('span', null, el('i', 'c2'), '–', el('i', 'c15')))), el('i', 'mk3'), el('i', 'mk4'));
  return b;
}
export function openSheet(title, node, onclose) {
  const d = el('dialog', 'overlay'); d.append(el('div', 'ohead', el('b', null, title), button('Закрыть', 'btn', () => d.close())), el('div', 'obody', node));
  d.addEventListener('close', () => { d.remove(); onclose?.(); }); d.addEventListener('click', e => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal(); return d;
}
