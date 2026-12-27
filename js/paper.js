// Вариант целиком (домашняя работа или полный вариант): лист КИМ, бланки, таблицы, проверка, самооценка части 2.
import { el, button, rich, hash } from './core/dom.js';
import { getSettings } from './core/storage.js';
import * as L from './core/links.js';
import * as srs from './core/srs.js';
import * as P from './core/progress.js';
import { ITEMS } from './data/gen.js';
import { question, noteBox, contextBox, points, filled, verdict, solution, selfCheck, blank1, openSheet, ruleBox } from './exam.js';
import { tables } from './pages/ref.js';
import { helper, helpNote, sender, HELP } from './help.js';

const CHLOR = 'При проведении расчётов для всех элементов, кроме хлора, используйте значения относительных атомных масс, выраженные целыми числами ({Ar(Cl)} = 35,5).'.replace('{Ar(Cl)}', 'Ar(Cl)');
const NOTE = {
  p1: 'Ответами к заданиям 1–17 являются цифра или последовательность цифр (чисел). Ответы сначала укажите в тексте работы, а затем перенесите в БЛАНК ОТВЕТОВ № 1 справа от номера соответствующего задания, начиная с первой клеточки, без пробелов, запятых и других дополнительных символов. Каждую цифру пишите в отдельной клеточке. Цифры в ответах на задания 2, 4, 9, 10, 12, 15, 17 могут повторяться.',
  calc: 'Ответом к заданиям 18, 19 является целое число или конечная десятичная дробь. Каждый символ пишите в отдельной клеточке. Единицы измерения физических величин в бланке ответа указывать не нужно. ' + CHLOR,
  c19: 'При выполнении задания 19 используйте величину, которая определена в задании 18, с указанной в нём степенью точности.',
  p2: 'Для ответов на задания 20–22 используйте БЛАНК ОТВЕТОВ № 2. Запишите сначала номер задания (20, 21 или 22), а затем развёрнутый ответ к нему. Ответы записывайте чётко и разборчиво. ' + CHLOR,
  p23: 'Для ответа на задание 23 используйте БЛАНК ОТВЕТОВ № 2. Запишите сначала номер задания, а затем развёрнутый ответ к нему, используя предложенную в задании табличную форму. На экзамене к выполнению задания 23 можно приступать не ранее чем через 30 минут после начала.',
};
const head = (p, right) => el('div', 'khead', el('span', null, `Тренировочный вариант ${p.v}`), el('b', null, 'ХИМИЯ, 9 класс'), el('span', null, right));

/** с подсказкой карточка вернётся раньше, после открытого решения – как неверная */
export const helpCap = n => n === 3 ? 1 : n ? 2 : 4;
/** текст для учителя: баллы, краткие ответы и решения части 2 как их написал ученик */
const full = p => p.themes[0] === 'full', aid = (d, k) => d.help?.[k] ? ` (${HELP[d.help[k]]})` : '';
export function resultText(p, list, d, m) {
  const part = f => list.reduce((a, e, k) => f(e.spec) ? [a[0] + m[k], a[1] + e.spec.pts] : a, [0, 0]), a = part(s => !s.open), b = part(s => s.open), show = v => String(v ?? '').replace(/\|/g, ' и ') || 'нет ответа';
  const written = v => { if (!v) return 'нет ответа'; if (typeof v === 'string') return v; return Object.values(v).flat(3).filter(Boolean).join('\n') || 'нет ответа'; };
  return [`ОГЭ химия: ${L.title(p.themes)}, вариант ${p.v}`, `Сдано: ${new Date(d.done).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}`,
    a[1] ? `Краткие ответы: ${a[0]} из ${a[1]}` : '', b[1] ? `Часть 2, самооценка: ${b[0]} из ${b[1]}` : '',
    full(p) ? '' : `Без помощи: ${list.filter((e, k) => !d.help?.[k]).length} из ${list.length} заданий`,
    '',
    ...list.map((e, k) => e.spec.open ? '' : `№ ${e.spec.task}${aid(d, k)}: ${m[k] === e.spec.pts ? 'верно' : `${show(d.a[k])}, верный ответ ${show(e.spec.answer || e.spec.fields?.join('|'))}`}`).filter(Boolean),
    ...list.flatMap((e, k) => e.spec.open ? ['', `№ ${e.spec.task}${aid(d, k)}, самооценка ${m[k]} из ${e.spec.pts}:`, written(d.a[k])] : []),
    '', `Ответы: ${location.href.split('#')[0].split('?')[0]}${L.href(p).replace('#hw', '#key')}`].filter((s, i, l) => s || l[i - 1]).join('\n');
}
/** заполняет host; возвращает функцию очистки */
export async function viewPaper(host, p) {
  const list = await L.load(p); if (!list.length) { host.replaceChildren(el('p', 'say', 'По этой ссылке нет заданий.')); return () => {}; }
  // подпись набора: если ответы сохранены для другого набора заданий, черновик не подходит
  const sig = hash(list.map(e => e.spec.id).join()), full = p.themes[0] === 'full';
  let d = L.draft.get(p); if (!d || d.sig !== sig) d = { sig, a: [], self: [], start: Date.now(), done: 0 };
  d.help ||= []; const helps = [];
  const save = () => L.draft.set(p, d), paper = el('div', 'paper'), qs = [];
  paper.append(head(p, L.title(p.themes)));
  const has = (a, b) => list.some(e => e.item.task >= a && e.item.task <= b), pair = has(18, 18) && has(19, 19);
  if (has(1, 17)) paper.append(el('h2', 'ph', 'Часть 1'), noteBox(NOTE.p1));
  let ctx = null, seen18 = false, seen20 = false;
  list.forEach(({ spec }, k) => {
    const n = spec.task;
    if ((n === 18 || n === 19) && !seen18) { seen18 = true; paper.append(noteBox(NOTE.calc)); }
    if (n >= 20 && !seen20) { seen20 = true; if (has(1, 19)) paper.append(el('div', 'note warn', el('b', null, '!'), el('p', null, 'Не забудьте перенести все ответы в бланк ответов № 1 в соответствии с инструкцией по выполнению работы. Проверьте, чтобы каждый ответ был записан в строке с номером соответствующего задания.'))); paper.append(el('h2', 'ph', 'Часть 2')); if (has(20, 22)) paper.append(noteBox(NOTE.p2)); }
    if (n === 23) paper.append(el('h3', 'ph', 'Практическое задание'), noteBox(NOTE.p23));
    if (spec.context && spec.context !== ctx) { ctx = spec.context; if (pair) paper.append(el('p', 'ital', 'Задания 18 и 19 выполняются с использованием следующего текста.')); paper.append(contextBox(ctx)); }
    if (n === 19 && pair) paper.append(noteBox(NOTE.c19));
    const q = question(spec, n, { value: d.a[k] ?? '', noContext: true, onInput: v => { d.a[k] = v; save(); bar(); } });
    qs.push(q); paper.append(q.node);
    // в полном варианте подсказок нет, как на экзамене
    if (!full && !d.done) { const h = helper(spec, { level: d.help[k] || 0, onLevel: x => { d.help[k] = x; save(); } }); helps.push(h); q.body.append(el('div', 'qtools', h.btn), h.box); }
  });
  paper.append(el('div', 'kfoot', 'Тренажёр ХимОГЭ. Формат заданий – по демоверсии ФИПИ 2027 года.'));
  const info = el('span', 'grow'), res = el('div', 'result'), foot = el('div', 'paperbar', info,
    button('Бланк № 1', 'btn', openBlank), button('Таблицы', 'btn', () => openSheet('Таблицы, которые дают на экзамене', tables())));
  const submit = button('Сдать работу', 'btn primary', () => {
    const miss = list.filter((e, k) => !filled(e.spec, d.a[k])).length;
    if (miss && !submit.dataset.sure) { submit.dataset.sure = 1; submit.textContent = `Без ответа: ${miss}. Всё равно сдать?`; setTimeout(() => { delete submit.dataset.sure; submit.textContent = 'Сдать работу'; }, 5000); return; }
    d.done = Date.now(); save(); finish(true);
  });
  foot.append(submit); host.replaceChildren(res, paper, foot);
  const t0 = Date.now(); let timer = null;
  function left() { const m = Math.max(0, 180 - Math.floor((Date.now() - d.start) / 6e4)); return m ? `осталось ${Math.floor(m / 60)} ч ${m % 60} мин` : 'время экзамена (3 часа) вышло, но закончить можно'; }
  function bar() { const n = list.filter((e, k) => filled(e.spec, d.a[k])).length; info.textContent = d.done ? '' : `Ответов: ${n} из ${list.length}${full ? ' · ' + left() : ''}`; }
  function openBlank() {
    openSheet('Бланк ответов № 1', blank1(list.map((e, k) => ({ n: e.spec.task, spec: e.spec, locked: !!d.done, get: () => d.a[k] ?? '',
      set: v => { d.a[k] = e.spec.fields && v.length > 1 ? (e.spec.one === 'X' ? v[0] + '|' + v.slice(1) : v.slice(0, -1) + '|' + v.slice(-1)) : v; qs[k].input.set?.(d.a[k]); save(); bar(); } }))));
  }
  const marks = () => list.map((e, k) => e.spec.open ? (d.self[k] || []).filter(Boolean).length : points(e.spec, d.a[k] ?? ''));
  function finish(fresh) {
    clearInterval(timer); submit.hidden = true; helps.forEach(h => { h.btn.parentNode.remove(); h.box.remove(); });
    list.forEach((e, k) => {
      const q = qs[k]; q.input.lock?.();
      if (e.spec.open) q.body.append(solution(e.spec), selfCheck(e.spec, d.self[k] ||= [], () => { save(); summary(); }), ruleBox(e.spec.task));
      else q.body.append(verdict(e.spec, d.a[k] ?? '', points(e.spec, d.a[k] ?? '')));
    });
    summary(); bar();
    if (fresh) {
      const m = marks(), one = list.map((e, k) => [e, m[k]]).filter(([e]) => !e.spec.open), per = Math.min(240, (Date.now() - t0) / 1000 / list.length);
      for (const [e, got] of one) { if (ITEMS.some(i => i.id === e.item.id)) srs.grade(e.item.id, Math.min(got === e.spec.pts ? 3 : got ? 2 : 1, helpCap(d.help[list.indexOf(e)]))); P.logAnswer(got === e.spec.pts, per); }
      P.queueSend(ITEMS, { mode: `Вариант: ${L.title(p.themes)}, № ${p.v}${p.tasks ? ', задания ' + p.tasks : ''}. ${helpNote(list.map(e => e.spec.task), d.help)}`.trim(), answered: one.length, correct: one.filter(([e, g]) => g === e.spec.pts).length, points: one.reduce((a, x) => a + x[1], 0), max: one.reduce((a, x) => a + x[0].spec.pts, 0), link: location.href.split('#')[0] + L.href(p) });
      scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  function summary() {
    const m = marks(), sum = f => list.reduce((a, e, k) => f(e) ? [a[0] + m[k], a[1] + e.spec.pts] : a, [0, 0]), a = sum(e => !e.spec.open), b = sum(e => e.spec.open), g = el('div', 'marks');
    L.results.set(p, { p: a[0] + b[0], max: a[1] + b[1], at: d.done });
    list.forEach((e, k) => { const x = button(`${e.spec.task}`, m[k] === e.spec.pts ? 'ok' : m[k] ? 'part' : 'bad', () => qs[k].node.scrollIntoView({ behavior: 'smooth' })); x.title = `Задание ${e.spec.task}: ${m[k]} из ${e.spec.pts}`; g.append(x); });
    const next = el('a', 'btn primary', 'Следующий вариант'); next.href = L.href({ ...p, ed: L.EDITION, v: p.v + 1 });
    const [send, sent] = sender(() => resultText(p, list, d, marks())), help = helpNote(list.map(e => e.spec.task), d.help);
    res.replaceChildren(el('div', 'card', el('h1', null, 'Результат'), a[1] ? el('p', 'say', 'Краткие ответы: ', el('b', null, `${a[0]} из ${a[1]}`)) : null,
      b[1] ? el('p', 'say', 'Развёрнутые ответы, твоя самооценка: ', el('b', null, `${b[0]} из ${b[1]}`)) : null,
      el('p', 'meta', b[1] ? 'Нажми на номер, чтобы перейти к разбору. В части 2 сравни решение с образцом и отметь выполненные пункты.' : 'Нажми на номер, чтобы перейти к разбору.'), g,
      help ? el('p', 'meta', help) : null,
      getSettings().hook ? el('p', 'meta', 'Результат кратких ответов отправлен учителю.') : null,
      el('div', 'row', send, next, button('Решить заново', 'btn', () => { L.draft.del(p); viewPaper(host, p); scrollTo(0, 0); })), sent));
  }
  if (d.done) finish(false); else { bar(); if (full) timer = setInterval(bar, 30000); }
  return () => clearInterval(timer);
}

/** ключ для учителя: ответы и решения без самих клеточек */
export async function viewKey(host, p) {
  const list = await L.load(p), w = el('div', 'paper key');
  w.append(head(p, 'Ответы · ' + L.title(p.themes)));
  for (const { spec } of list) {
    const b = el('div', 'ex-body'); if (spec.sol) b.append(solution(spec)); else { const x = el('p'); x.innerHTML = `<b>${spec.answer}${spec.unit ? ' ' + spec.unit : ''}</b> · ${rich(spec.explain)}`; b.append(x); }
    w.append(el('section', 'exq', el('span', 'num', String(spec.task)), b));
  }
  const a = el('a', 'btn', 'Открыть задания'); a.href = L.href(p); host.replaceChildren(w, el('div', 'row', a));
}
