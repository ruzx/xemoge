// Помощь к заданию в три шага: 1) совет и правило, 2) начало решения именно этого задания, 3) полное решение.
import { TOPIC } from '../data/topics.js';
const LET = ['А', 'Б', 'В', 'Г'];
/** второй шаг: часть ответа, чтобы сдвинуться с места */
export function startHint(s) {
  if (s.open) { const k = /^X – /.test(s.sol[0]) ? 1 : 2; return ['Начни так:', ...s.sol.slice(0, k).map(x => x.replace(/ ?Возможный вариант решения:$/, '').replace(/^\d+ \| /, ''))]; }
  if (s.left) return [`Первая пара: ${LET[0]} – ${s.answer[0]}. Остальные найди так же.`];
  if (s.roles) return [`${s.roles[0]} – это ${s.answer[0]}) ${s.list[s.answer[0] - 1]}.`];
  if (s.inline) return [`Первым идёт ${s.answer[0]}) ${s.inline[s.answer[0] - 1]}.`];
  if (s.fields) return [`${s.one === 'Y' ? 'Y' : 'X'} = ${s.fields[s.one === 'Y' ? 1 : 0]}. Второе число найди по рисунку.`];
  if (s.number) { const e = s.explain.replace(/ ?Получаем.*$/, '').replace(/ = [\d,]+ % из задания 18/, ' из задания 18'); return ['Начни так:', e !== s.explain ? e : e.split(' = ').slice(0, 2).join(' = ') + ' = …']; }
  const bad = s.list.map((t, i) => [String(i + 1), t]).filter(([n]) => !s.answer.includes(n));
  if (!bad.length) return ['Проверь каждый вариант отдельно: верных больше двух.'];
  return ['Точно не подходит:', ...bad.slice(0, s.any ? 1 : 2).map(([n, t]) => `${n}) ${t}`)];
}
export const hints = s => ({ tip: TOPIC[s.task].tip, rule: TOPIC[s.task].rule, start: startHint(s) });
/** отметка о помощи в результатах */
export const HELP = ['', 'с подсказкой', 'с подсказкой', 'решение открыто'];
