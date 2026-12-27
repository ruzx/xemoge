// Подборки по ссылке. Одна и та же ссылка всегда даёт одни и те же задания: выбор зависит только от темы, номера
// варианта и банка. Перед расширением банка запустите `node tools/freeze.mjs` — старые ссылки останутся прежними.
import { ITEMS } from './gen.js';
import { THEME } from './themes.js';
import { withSeed, shuffle } from '../core/dom.js';
// для темы-элемента: сначала «самые химические» задания, остальные чередуются от варианта к варианту
const CORE = [8, 9, 10, 11, 12, 14, 17, 18, 19, 4], ROT = [7, 16, 5, 13, 6, 3, 1, 15, 2], OPEN = [[21, 22], [20, 23]];

export const inTheme = id => i => id === 'full' || (THEME[id]?.el ? i.tags.includes(id) : THEME[id]?.tasks.includes(i.task));
/** «7-10,20x3» → [[7,1],[8,1],[9,1],[10,1],[20,3]]; число после x — сколько таких заданий */
export function parseTasks(s) {
  const out = new Map();
  for (const p of String(s || '').split(',')) {
    const m = p.trim().match(/^(\d+)(?:-(\d+))?(?:x(\d+))?$/); if (!m) continue;
    for (let n = Math.max(1, +m[1]); n <= Math.min(23, +(m[2] || m[1])); n++) out.set(n, Math.min(12, +(m[3] || 0)));
  }
  return [...out].sort((a, b) => a[0] - b[0]);
}
function plan(themes, v, pool, tasks) {
  const has = t => pool.some(i => i.task === t);
  if (tasks.length) { const l = tasks.filter(([t]) => has(t)), auto = Math.max(1, Math.floor(10 / l.length)); return l.map(([t, n]) => [t, n || (t >= 20 ? Math.min(3, auto) : auto)]); }
  if (themes[0] === 'full') return Array.from({ length: 23 }, (_, i) => [i + 1, 1]);
  const all = [...new Set(pool.map(i => i.task))].sort((a, b) => a - b), one = all.filter(t => t < 20);
  let p1;
  if (one.length > 10) {
    const rest = ROT.filter(has), k = 12 - CORE.filter(has).length;
    p1 = [...CORE.filter(has), ...Array.from({ length: Math.min(k, rest.length) }, (_, j) => rest[((v - 1) * k + j) % rest.length])].map(t => [t, 1]);
  } else { const n = Math.min(4, Math.max(1, Math.round(12 / one.length))); p1 = one.map(t => [t, n]); }
  let p2 = OPEN[(v - 1) % 2].filter(has).map(t => [t, 1]);
  const open = all.filter(t => t >= 20);
  if (p2.length < 2 && open.length) p2 = open.length === 1 ? [[open[0], 2]] : open.slice(0, 2).map(t => [t, 1]);
  return [...p1, ...p2].sort((a, b) => a[0] - b[0]);
}
/** themes: ['carbon'] или ['full']; v — номер варианта; tasks — строка «7-10,20x3» → [{ item, spec }] */
export function build(themes, v, tasks = '') {
  const pool = ITEMS.filter(i => themes.some(id => inTheme(id)(i))), focus = themes.find(id => THEME[id]?.el), key = `${themes.join('+')}|${tasks}`;
  const need = plan(themes, v, pool, parseTasks(tasks)), pair = need.some(x => x[0] === 18) && need.some(x => x[0] === 19), out = [];
  for (const [t, n] of need) {
    const src = pair && t === 19 ? 18 : t, list = withSeed(`${key}|${src}`, () => shuffle(pool.filter(i => i.task === src)));
    for (let j = 0; j < n; j++) {
      let item = list[((v - 1) * n + j) % list.length];
      if (src !== t) item = ITEMS.find(i => i.id === item.id.replace('t18:', 't19:'));
      const seed = `${key}|${v}|${src}|${j}|${item.id.slice(item.id.indexOf(':'))}`;
      let spec; for (let k = 0; k < 6 && !spec; k++) spec = withSeed(seed + (k || ''), () => item.make({ focus, alone: !pair }));
      if (spec) out.push({ item, spec });
    }
  }
  // задания 18 и 19 идут парами с одним текстом
  if (pair) { const a = out.filter(e => e.item.task === 18), b = out.filter(e => e.item.task === 19), k = out.indexOf(a[0]); out.splice(k, a.length + b.length, ...a.flatMap((e, i) => b[i] ? [e, b[i]] : [e])); }
  return out;
}
