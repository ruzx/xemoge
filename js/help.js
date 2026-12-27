// Кнопки помощи во время решения: «Подсказка» → «Ещё подсказка» → «Показать решение» и таблицы с экзамена.
import { el, button, rich } from './core/dom.js';
import { hints, HELP } from './core/hints.js';
import { openSheet, solution } from './exam.js';
import { tables } from './pages/ref.js';
const p = (s, cls) => { const e = el('p', cls); e.innerHTML = rich(s); return e; };
const NEXT = ['Подсказка', 'Ещё подсказка', 'Показать решение'];
export const tablesBtn = () => button('Таблицы', 'btn small', () => openSheet('Таблицы, которые дают на экзамене', tables()));
/** level – сколько шагов уже открыто; onLevel(n) вызывается при каждом новом; onSolution заменяет показ решения (тренировка) */
export function helper(spec, { level = 0, onLevel = () => {}, onSolution } = {}) {
  const box = el('div', 'helpbox'), h = hints(spec), btn = button(NEXT[0], 'btn small helpbtn', () => { if (level < 3) { level++; onLevel(level); draw(); if (level < 3 || !onSolution) box.lastChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } });
  box.setAttribute('role', 'status');
  const steps = [
    () => { const d = el('div', 'helpstep'); if (spec.task >= 19) d.append(...h.rule.map(r => p(r))); else { const r = el('details', 'rule', el('summary', null, 'Правило'), ...h.rule.map(x => p(x))); d.append(p(h.tip), r); } return d; },
    () => el('div', 'helpstep', ...h.start.map(x => p(x))),
    () => spec.open ? el('div', 'helpstep', solution(spec)) : el('div', 'helpstep', p(`[[Ответ: ${spec.fields ? `X = ${spec.fields[0]}, Y = ${spec.fields[1]}` : spec.answer}${spec.unit ? ' ' + spec.unit : ''}]]`), p(spec.explain || '')),
  ];
  function draw() {
    while (box.children.length < level && !(onSolution && box.children.length === 2)) box.append(steps[box.children.length]());
    btn.textContent = NEXT[level] || ''; btn.hidden = level >= 3; box.hidden = !level;
    if (level === 3) onSolution?.();
  }
  if (level) draw(); else box.hidden = true;
  return { btn, box, get level() { return level; }, lock() { btn.hidden = true; } };
}
/** «С подсказкой: № 4, 8. Решение открыто: № 21.» */
export function helpNote(tasks, levels) {
  const l = f => tasks.filter((t, k) => f(levels[k] || 0)).join(', '), a = l(x => x === 1 || x === 2), b = l(x => x === 3);
  return [a && `С подсказкой: № ${a}.`, b && `Решение открыто: № ${b}.`].filter(Boolean).join(' ');
}
/** «Отправить результаты»: на телефоне – меню «Поделиться», на компьютере – копирование. Возвращает [кнопка, строка состояния] */
export function sender(text) {
  const sent = el('div', 'meta');
  return [button('Отправить результаты', 'btn', async () => {
    const t = text();
    try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ text: t }); await navigator.clipboard.writeText(t); sent.textContent = 'Скопировано, вставь в сообщение.'; }
    catch (e) { if (e.name !== 'AbortError') { const a = el('textarea', 'copybox'); a.value = t; a.readOnly = true; sent.replaceChildren('Скопируй и отправь:', a); a.select(); } }
  }), sent];
}
export { HELP };
