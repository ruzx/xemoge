// Страница учителя (#teacher). Ученику нигде не показывается, но паролем не защищена.
import { el, button, today } from '../core/dom.js';
import { store, getSettings, setSettings, exportAll, importAll, resetAll } from '../core/storage.js';
import * as L from '../core/links.js';
import * as P from '../core/progress.js';
import * as srs from '../core/srs.js';
import { THEMES } from '../data/themes.js';
import { TOPICS } from '../data/topics.js';
import { ITEMS } from '../data/gen.js';
import { inTheme } from '../data/select.js';
const base = () => location.href.split('#')[0].split('?')[0];
export const HOOK = /^https:\/\/script\.google\.com\/[\w\-/.?=&]+$/;
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function readSetup(s) { try { const o = JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))); return { name: String(o.name || '').slice(0, 40), hook: HOOK.test(o.hook) ? o.hook : '' }; } catch { return null; } }
function linkBox(label) {
  const i = el('input'); i.readOnly = true; i.addEventListener('focus', () => i.select()); const st = el('span', 'meta'), open = el('a', 'btn', 'Открыть'); open.target = '_blank';
  const box = el('div', 'linkbox', el('label', null, label, i), el('div', 'row', button('Скопировать', 'btn primary', async () => { try { await navigator.clipboard.writeText(i.value); st.textContent = 'Скопировано'; } catch { i.focus(); st.textContent = 'Нажмите Ctrl+C'; } setTimeout(() => { st.textContent = ''; }, 2500); }), open, st));
  box.set = u => { i.value = u; open.href = u; }; return box;
}
export function viewTeacher(render) {
  const w = el('main', 'wrap teacher'), s = getSettings();
  w.append(el('h1', null, 'Для учителя'), el('p', 'meta', 'Ученик не видит ссылок на эту страницу. Паролем она не защищена.'));
  // конструктор
  const chosen = new Set(['carbon']), v = el('input'); v.type = 'number'; v.min = 1; v.value = 1;
  const tasks = el('input'); tasks.placeholder = 'например: 7-10, 14, 21x2'; const cnt = el('p', 'meta'), hw = linkBox('Ссылка для ученика'), key = linkBox('Ответы и решения (для вас)');
  const boxes = el('div', 'checks', ...[...THEMES, { id: 'full', title: 'Полный вариант, все 23 задания' }].map(t => { const c = el('input'); c.type = 'checkbox'; c.value = t.id; c.checked = chosen.has(t.id); c.addEventListener('change', () => { c.checked ? chosen.add(t.id) : chosen.delete(t.id); upd(); }); return el('label', null, c, el('span', null, t.title)); }));
  async function upd() {
    const p = { ed: L.EDITION, themes: chosen.has('full') ? ['full'] : [...THEMES.map(t => t.id)].filter(t => chosen.has(t)), v: Math.max(1, +v.value || 1), tasks: tasks.value.replace(/\s/g, '').replace(/х/g, 'x').replace(/[^\dx,-]/g, '') };
    if (!p.themes.length) { cnt.textContent = 'Выберите тему.'; return; }
    hw.set(base() + L.href(p)); key.set(base() + L.href(p).replace('#hw', '#key'));
    const l = await L.load(p); cnt.textContent = `В работе заданий: ${l.length}. Номера: ${l.map(e => e.item.task).join(', ')}. Максимум баллов: ${l.reduce((a, e) => a + e.spec.pts, 0)}.`;
  }
  v.addEventListener('input', upd); tasks.addEventListener('input', upd);
  w.append(el('section', 'card', el('h2', null, 'Домашняя работа по ссылке'), boxes, el('div', 'two', el('label', null, 'Вариант', v), el('label', null, 'Только эти задания (необязательно)', tasks)), cnt, hw, key,
    el('p', 'meta', 'Одна и та же ссылка всегда открывает одни и те же задания. Другой номер варианта даёт другую работу. «21x2» означает два задания № 21.'))); upd();
  // банк
  const t = el('table', 'plain'); t.append(el('tr', null, el('th', null, 'Тема'), el('th', null, 'Карточек'), el('th', null, 'Номера заданий')));
  THEMES.forEach(th => { const l = ITEMS.filter(inTheme(th.id)); t.append(el('tr', null, el('td', null, th.title), el('td', null, String(l.length)), el('td', null, th.el ? 'все номера' : th.tasks.join(', ')))); });
  w.append(el('section', 'card', el('h2', null, `Банк: ${ITEMS.length} карточек`), el('p', 'meta', 'Карточка – это заготовка, из которой получается много разных заданий.'), el('div', 'scroll', t),
    el('details', null, el('summary', null, 'По номерам заданий'), el('p', null, TOPICS.map(x => `№ ${x.n}: ${ITEMS.filter(i => i.task === x.n).length}`).join(', ') + '.'))));
  // отчёты
  const nm = el('input'); nm.value = s.name; nm.maxLength = 40; const hk = el('input'); hk.value = s.hook; hk.placeholder = 'https://script.google.com/macros/s/…/exec'; const su = linkBox('Ссылка подключения: откройте её на устройстве ученика'), note = el('p', 'meta');
  const upS = () => { const ok = !hk.value || HOOK.test(hk.value.trim()); note.textContent = ok ? '' : 'Нужен адрес, который начинается с https://script.google.com/'; su.hidden = !hk.value || !ok; su.set(base() + '#setup=' + enc({ name: nm.value.trim(), hook: hk.value.trim() })); };
  [nm, hk].forEach(i => i.addEventListener('input', upS));
  w.append(el('section', 'card', el('h2', null, 'Отчёты'), el('p', 'meta', 'Результаты могут приходить в вашу Google Таблицу. Инструкция – в файле «Автоотчёт для родителей.md». Ученик увидит понятный вопрос и сам подтвердит отправку.'), el('label', null, 'Имя ученика', nm), el('label', null, 'Адрес скрипта', hk), note, su)); upS();
  // это устройство
  const out = el('p', 'meta'), rep = linkBox('Отчёт с этого устройства'); rep.set(P.reportLink(P.snapshot(ITEMS)));
  const file = el('input'); file.type = 'file'; file.accept = '.json'; file.hidden = true; file.addEventListener('change', async () => { try { importAll(JSON.parse(await file.files[0].text())); srs.reload(); out.textContent = 'Прогресс загружен.'; } catch { out.textContent = 'Не удалось прочитать файл.'; } });
  const ord = el('select'); [['order', 'По одному новому заданию'], ['all', 'По два новых задания']].forEach(([a, b]) => { const o = el('option', null, b); o.value = a; ord.append(o); }); ord.value = s.start; ord.addEventListener('change', () => setSettings({ start: ord.value }));
  const rst = button('Сбросить прогресс', 'btn', () => { if (rst.dataset.sure) { resetAll(); srs.reload(); out.textContent = 'Прогресс сброшен.'; delete rst.dataset.sure; rst.textContent = 'Сбросить прогресс'; } else { rst.dataset.sure = 1; rst.textContent = 'Точно сбросить? Нажмите ещё раз'; } });
  w.append(el('section', 'card', el('h2', null, 'Это устройство'), rep, el('label', null, 'Темп тренировки дня', ord), el('div', 'row', button('Сохранить прогресс в файл', 'btn', () => { const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(exportAll())], { type: 'application/json' })); a.download = `himoge-progress-${today()}.json`; a.click(); }), button('Загрузить из файла', 'btn', () => file.click()), file, rst), out));
  return w;
}
