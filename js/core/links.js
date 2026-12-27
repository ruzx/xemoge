// Адреса подборок: #hw/<издание банка>/<тема[+тема]>/<вариант>[/<задания>]. Издание фиксирует банк заданий:
// когда банк расширяют, прежняя версия лежит в js/editions/<N>, и старые ссылки дают прежние задания.
import { store } from './storage.js';
import { THEME } from '../data/themes.js';
export const EDITION = 1;
export function parse(h) {
  const [, ed, th, v, tasks = ''] = decodeURIComponent(h).split('/'), themes = (th || '').split('+').filter(t => t === 'full' || THEME[t]);
  if (!themes.length || !(+v >= 1)) return null;
  return { ed: Math.max(1, Math.min(EDITION, +ed || 1)), themes: themes.includes('full') ? ['full'] : themes, v: Math.min(9999, Math.floor(+v)), tasks: tasks.replace(/[^\dx,-]/g, '') };
}
export const href = ({ ed = EDITION, themes, v, tasks }) => `#hw/${ed}/${themes.join('+')}/${v}${tasks ? '/' + tasks : ''}`;
export const load = async p => (p.ed === EDITION ? await import('../data/select.js') : await import(`../editions/${p.ed}/data/select.js`)).build(p.themes, p.v, p.tasks);
export const title = themes => themes.map(t => t === 'full' ? 'Полный вариант' : THEME[t].title).join(' + ');
const key = p => `${p.ed}|${p.themes.join('+')}|${p.v}|${p.tasks || ''}`;
export const draft = { get: p => store.get('draft:' + key(p), null), set: (p, d) => store.set('draft:' + key(p), d), del: p => store.del('draft:' + key(p)) };
export const results = { get: p => store.get('hw', {})[key(p)], set(p, r) { const h = store.get('hw', {}); h[key(p)] = r; store.set('hw', h); } };
/** первый ещё не решённый вариант темы */
export function nextVariant(themes) { let v = 1; while (results.get({ ed: EDITION, themes, v })) v++; return v; }
