// Одностраничное приложение. Адреса: главная (#), тренировка (#play, #play/t/N, #play/th/<тема>), задание (#t/N),
// тема (#topic/<тема>), домашняя работа или полный вариант (#hw/1/<тема>/<вариант>), таблицы (#ref), об экзамене (#exam),
// прогресс (#progress). Для учителя, без ссылок у ученика: #teacher, #key/…, #setup=…, отчёт #r=…
import { ITEMS } from './data/gen.js';
import { THEMES, THEME } from './data/themes.js';
import { inTheme } from './data/select.js';
import { TOPICS, TOPIC, ORDER, MAX } from './data/topics.js';
import * as srs from './core/srs.js';
import { buildSession, buildTopic, buildTheme, started, fade } from './core/session.js';
import * as P from './core/progress.js';
import * as L from './core/links.js';
import { getSettings, setSettings, applyTheme } from './core/storage.js';
import { el, button, $, today, rich } from './core/dom.js';
import { RUN, runPrinciple, classic } from './games.js';
import { runExam } from './exam.js';
import { viewPaper, viewKey, helpCap } from './paper.js';
import { viewRef } from './pages/ref.js';
import { helper, tablesBtn, helpNote, sender, HELP } from './help.js';
import { viewMin, minFor, minCard } from './pages/min.js';
import { viewInfo, countdown, EXAM, plural } from './pages/info.js';
import { viewTeacher, readSetup } from './pages/teacher.js';
import { sfx } from './sfx.js';

P.migrate(ITEMS);
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
const main = $('#main');
const byId = new Map(ITEMS.map(i => [i.id, i]));
let playing = false, leave = null;
const oge = () => getSettings().style !== 'classic';

addEventListener('hashchange', route);
addEventListener('online', () => P.flush());

function route() {
  const h = location.hash.slice(1), page = (...a) => main.replaceChildren(topbar(true), ...a);
  document.body.classList.toggle('playing', /^(play|hw)/.test(h)); playing = false; play.token = null; leave?.(); leave = null;
  document.querySelectorAll('dialog').forEach(d => d.close());
  scrollTo(0, 0);
  if (h.startsWith('r=')) return viewReport(P.readReport(h.slice(2)));
  if (h.startsWith('setup=')) return viewSetup(readSetup(h.slice(6)));
  if (h === 'play') return play(buildSession(ITEMS, getSettings()), 'Тренировка дня');
  if (h.startsWith('play/t/') && TOPIC[h.split('/')[2]]) return play(buildTopic(ITEMS, +h.split('/')[2]), 'Задание ' + h.split('/')[2]);
  if (h.startsWith('play/th/') && THEME[h.split('/')[2]]) { const t = THEME[h.split('/')[2]]; return play(buildTheme(ITEMS.filter(inTheme(t.id))), 'Тема: ' + t.title, t.el ? t.id : null); }
  if (h.startsWith('hw/') || h.startsWith('key/')) return openLink(h);
  if (h.startsWith('mock')) { location.replace(L.href({ themes: ['full'], v: L.nextVariant(['full']) })); return; }
  if (h.startsWith('t/')) return viewTopic(+h.split('/')[1]);
  if (h.startsWith('topic/') && THEME[h.split('/')[1]]) return viewTheme(THEME[h.split('/')[1]]);
  if (h === 'ref') return page(viewRef());
  if (h === 'min') return page(viewMin());
  if (h === 'exam') return page(viewInfo());
  if (h === 'teacher') return page(viewTeacher());
  if (h === 'progress') return viewProgress();
  viewHome();
}
/** домашняя работа по ссылке: в виде «как на ОГЭ» – лист с бланком, в обычном виде – те же задания по одному */
async function openLink(h) {
  const p = L.parse(h), token = Symbol(); play.token = token;
  if (!p) return viewHome();
  const host = el('main', 'wrap wide paperwrap', el('p', 'meta', 'Загрузка…'));
  const err = () => { host.replaceChildren(el('p', 'say', 'Не удалось открыть задания. Проверь интернет и обнови страницу.')); main.replaceChildren(topbar(true), host); };
  try {
    if (h.startsWith('key/')) { main.replaceChildren(topbar(true), host); return await viewKey(host, p); }
    if (oge()) { main.replaceChildren(topbar(true), host); playing = true; const off = await viewPaper(host, p); if (play.token === token) leave = off; else off(); return; }
    const list = await L.load(p); if (play.token === token) play(list, `Вариант: ${L.title(p.themes)}, № ${p.v}`, null, p);
  } catch (e) { console.error(e); err(); }
}
/** подключение отчётов по ссылке от учителя: ученик видит, что именно включается */
function viewSetup(o) {
  const w = el('main', 'wrap'); history.replaceState(null, '', '#');
  if (!o?.hook) w.append(el('p', 'say', 'Ссылка подключения не подходит. Попроси учителя прислать её ещё раз.'));
  else w.append(el('h1', null, 'Отправлять результаты учителю?'), el('p', null, 'После каждого занятия учитель получит: имя, дату, число верных ответов, время, прогноз балла и слабые задания. Сами ответы не отправляются.'), el('p', null, 'Имя: ', el('b', null, o.name || 'не указано')),
    el('div', 'row', button('Да, отправлять', 'btn primary', () => { setSettings({ name: o.name, hook: o.hook }); location.hash = '#'; route(); }), button('Нет', 'btn', () => { location.hash = '#'; route(); })), el('p', 'meta', 'Отключить можно в любой момент в настройках.'));
  main.replaceChildren(topbar(true), w);
}

// ——— шапка ———
/** переключатель вида: есть на всех страницах и в домашней работе */
function viewSwitch() {
  const sw = button('', 'btn ghost viewsw', () => { setSettings({ style: oge() ? 'classic' : 'oge' }); applyTheme(); route(); });
  sw.append(el('span', 'long', 'Вид: '), oge() ? 'ОГЭ' : 'обычный', el('span', 'sw' + (oge() ? ' on' : ''))); sw.title = 'Переключить вид: как на экзамене или обычный'; sw.setAttribute('aria-label', `Вид: ${oge() ? 'как на ОГЭ' : 'обычный'}. Переключить`);
  return sw;
}
function topbar(back) {
  const lv = P.level();
  const bar = el('header', 'topbar');
  if (back) { const a = el('a', 'btn ghost icon', '←'); a.href = '#'; a.setAttribute('aria-label', 'На главную'); bar.append(a); }
  const brand = el('a', 'brand'); brand.href = '#'; brand.innerHTML = '<img src="icons/icon.svg" alt="" width="30" height="30"><b>ХимОГЭ</b>'; bar.append(brand);
  bar.append(el('span', 'grow'));
  const sw = viewSwitch();
  const lvl = el('a', 'lvl'); lvl.href = '#progress'; lvl.title = `${P.xp()} XP`;
  lvl.append(el('span', 'lvname', lv.name), el('span', 'xpbar', el('i')));
  lvl.querySelector('i').style.width = Math.round(lv.pct * 100) + '%';
  bar.append(sw); if (!oge()) bar.append(lvl); bar.append(button('⚙', 'btn ghost icon', openSettings));
  bar.lastChild.setAttribute('aria-label', 'Настройки');
  return bar;
}

// ——— главная ———
function viewHome() {
  const f = P.forecast(ITEMS); const s = getSettings();
  const next = ORDER.find(n => !started(ITEMS, n));
  const wrap = el('main', 'wrap');
  const left = countdown(), full = L.nextVariant(['full']);
  const when = link('#exam', 'when', ''); when.append(el('b', null, left ? `До ОГЭ по химии ${left}` : 'ОГЭ по химии'), el('span', 'meta', `${EXAM.text}. Даты, план и советы`)); wrap.append(when);
  const start = el('a', 'start'); start.href = '#play';
  start.innerHTML = `<span class="play">▶</span><span><b>Тренировка дня</b><span class="meta">≈ ${s.minutes} мин${next ? ` · новое: задание ${next}, «${TOPIC[next].title}»` : ' · повторение и слабые места'}</span></span>`;
  wrap.append(start);
  wrap.append(el('div', 'row tiles2', link(L.href({ themes: ['full'], v: full }), 'btn', `Полный вариант ОГЭ № ${full}`), link('#min', 'btn', 'Самое главное'), link('#ref', 'btn', 'Таблицы с экзамена'), link('#exam', 'btn', 'Об экзамене'), link('#progress', 'btn', 'Мой прогресс')));
  wrap.append(forecastCard(f.score, f.grade));
  wrap.append(el('h2', null, 'Темы'), el('p', 'meta', 'Прошли тему на уроке – открой её и реши вариант.'));
  wrap.append(el('div', 'themes', ...THEMES.map(t => { const n = L.nextVariant([t.id]) - 1, a = link('#topic/' + t.id, 'theme', ''); a.append(el('b', null, t.title), el('span', 'meta', n ? `решено вариантов: ${n}` : 'вариант 1')); return a; })));
  wrap.append(el('h2', null, 'Задания 1–23'));
  wrap.append(el('p', 'meta', 'Процент показывает, насколько уверенно задание решается сейчас.'));
  wrap.append(taskMap(f.per));
  wrap.append(el('p', 'meta foot', 'Формат и баллы по демоверсии и спецификации ФИПИ 2027 года. Прогресс хранится в этом браузере.'));
  main.replaceChildren(topbar(), wrap);
}
/** страница темы: варианты с постоянными заданиями и короткая тренировка */
function viewTheme(t) {
  const w = el('main', 'wrap'), next = L.nextVariant([t.id]), n = ITEMS.filter(inTheme(t.id)).length;
  w.append(el('h1', null, t.title), el('p', 'meta', t.el ? 'Все типы заданий ОГЭ на вещества этой темы.' : `Задания ОГЭ № ${t.tasks.join(', ')}.`),
    el('div', 'row', link(L.href({ themes: [t.id], v: next }), 'btn primary', `Решать вариант ${next}`), link('#play/th/' + t.id, 'btn', 'Короткая тренировка, 10 заданий')));
  if (minFor(t.id).length) { const m = el('details', 'mintopic', el('summary', null, 'Самое главное по теме')); m.append(...minFor(t.id).map(minCard)); w.append(m); }
  const g = el('div', 'variants');
  for (let v = 1; v <= Math.max(8, next + 3); v++) { const p = { ed: L.EDITION, themes: [t.id], v }, r = L.results.get(p), a = link(L.href(p), 'variant' + (r ? ' done' : L.draft.get(p) ? ' open' : ''), ''); a.append(el('b', null, String(v)), el('span', 'meta', r ? `${r.p} из ${r.max}` : L.draft.get(p) ? 'начат' : 'новый')); g.append(a); }
  w.append(el('h2', null, 'Варианты'), g, el('p', 'meta', `В теме ${n} ${plural(n, 'карточка', 'карточки', 'карточек')}. Номер варианта всегда открывает одни и те же задания.`));
  if (t.el) w.append(el('h2', null, 'Как решать'), el('div', 'chips', ...[7, 8, 9, 10, 12, 14, 17, 21, 22, 23].map(k => link('#t/' + k, 'chip', `№ ${k} ${TOPIC[k].title}`))));
  else w.append(el('h2', null, 'Как решать'), el('div', 'chips', ...t.tasks.map(k => link('#t/' + k, 'chip', `№ ${k} ${TOPIC[k].title}`))));
  main.replaceChildren(topbar(true), w);
}
const link = (href, cls, text) => { const a = el('a', cls, text); a.href = href; return a; };
function forecastCard(score, grade, small) {
  const c = el('div', 'card forecast');
  c.innerHTML = `<div class="fc-top"><span class="meta">Прогноз на ОГЭ</span><span class="fc-score"><b>${score}</b> / ${MAX}</span>${score ? `<span class="grade g${grade}">«${grade}»</span>` : '<span class="meta">появится после первой тренировки</span>'}</div>
    <div class="scale"><i style="width:${Math.round(100 * score / MAX)}%"></i>${[10, 21, 31].map(v => `<span class="tick" style="left:${100 * v / MAX}%"><em>${v}</em></span>`).join('')}</div>
    ${small ? '' : `<p class="meta">«3» от 10 баллов, «4» от 21, «5» от 31 (шкала 2026 года). Прогноз растёт, когда решаешь верно и без долгих перерывов.</p>`}`;
  return c;
}
function taskMap(per) {
  const box = el('div', 'tmap');
  for (const [label, from, to] of [['Часть 1 · краткий ответ', 1, 19], ['Часть 2 · развёрнутый ответ', 20, 23]]) {
    box.append(el('h3', 'part-h', label));
    const g = el('div', 'grid');
    for (const t of TOPICS.filter(t => t.n >= from && t.n <= to)) {
      const m = per.find(p => p.n === t.n).m, pct = Math.round(m * 100);
      const a = el('a', 'tile' + (started(ITEMS, t.n) ? '' : ' fresh')); a.href = '#t/' + t.n;
      a.style.setProperty('--m', pct);
      a.innerHTML = `<span class="ring"><span>${t.n}</span></span><span class="tt"><b>${t.title}</b><span class="meta">${t.short} · ${t.pts} ${plural(t.pts, 'балл', 'балла', 'баллов')}</span></span><span class="pct">${started(ITEMS, t.n) ? pct + '%' : 'новое'}</span>`;
      g.append(a);
    }
    box.append(g);
  }
  return box;
}

// ——— страница задания ———
function viewTopic(n) {
  const t = TOPIC[n]; if (!t) return viewHome();
  const wrap = el('main', 'wrap');
  wrap.append(el('div', 'qhead', el('span', 'tag', `Задание ${n}`), el('span', 'meta', `${t.pts} ${plural(t.pts, 'балл', 'балла', 'баллов')} · ${n <= 19 ? 'часть 1' : 'часть 2'}`)));
  wrap.append(el('h1', null, t.title));
  const card = el('div', 'principle');
  for (const r of t.rule) { const p = el('p'); p.innerHTML = rich(r); card.append(p); }
  const ex = el('div', 'ex'); ex.innerHTML = '<b>Пример.</b> ' + rich(t.example); card.append(ex);
  const tip = el('p', 'tip'); tip.innerHTML = rich(t.tip); card.append(tip);
  wrap.append(card);
  const all = ITEMS.filter(i => i.task === n), seen = all.filter(i => srs.seen(i.id)).length;
  wrap.append(el('p', 'meta', `Владение: ${Math.round(P.mastery(ITEMS, n) * 100)} % · встречено ${seen} из ${all.length} ${plural(all.length, 'карточки', 'карточек', 'карточек')}.`));
  wrap.append(el('div', 'row', link(`#play/t/${n}`, 'btn primary', 'Тренировать это задание'), link('#', 'btn ghost', 'На главную')));
  main.replaceChildren(topbar(true), wrap);
}

// ——— тренировка ———
const resume = new Map();   // обычный вид: где остановились в работе по ссылке, если переключить вид и вернуться
async function play(queue, mode, focus = null, paper = null) {
  playing = true;
  const token = Symbol(); play.token = token;
  queue = queue.filter(e => e.learn || e.item);
  const bar = el('div', 'progress', el('div', 'pbar'));
  const top = el('header', 'topbar'); const x = link('#', 'btn ghost icon', '✕'); x.setAttribute('aria-label', 'Закончить');
  const combo = el('span', 'combo'); const xpS = el('span', 'xpgain', '+0 XP'), ex = oge();
  top.append(x, bar); if (!ex && !paper) top.append(combo, xpS); if (paper) top.append(viewSwitch());
  const stage = el('main', 'wrap task' + (ex ? ' oge' : ''));
  main.replaceChildren(top, stage);
  const f0 = P.forecast(ITEMS).score, xp0 = P.xp();
  let k = 0, n = 0, right = 0, streak = 0, gained = 0; const requeued = new Set(); let got = 0, max = 0, log = [];
  const rk = paper && L.href(paper); if (resume.has(rk)) ({ k, n, right, got, max, log } = resume.get(rk));
  if (!queue.length) stage.append(el('p', 'say', 'Сейчас нечего повторять. Загляни завтра или выбери тему.'));
  while (k < queue.length) {
    if (play.token !== token) return;
    bar.firstChild.style.width = (100 * k / queue.length) + '%';
    const e = queue[k];
    window.__xem = { entry: e, k };
    if (e.learn) { await runPrinciple(stage, e.learn); k++; continue; }
    const it = e.item;
    let spec = e.spec; try { spec ||= it.make({ focus, alone: true }); } catch (err) { console.error(it.id, err); }
    if (!spec) { k++; continue; }
    window.__xem.spec = spec;
    const ctx = { task: it.task, again: e.again, level: fade.get(it.id) };
    const t0 = Date.now();
    const help = paper?.themes[0] === 'full' ? null : helper(spec, ex ? { onSolution: () => ctx.submit() } : {});
    ctx.help = help; ctx.tables = tablesBtn(); if (!ex) ctx.tools = el('div', 'qtools', help?.btn, ctx.tables, help?.box);
    let old = ex ? null : classic(spec), r = ex ? await runExam(stage, spec, ctx) : await RUN[old.type](stage, old, ctx);
    if (play.token !== token) return;
    const secs = (Date.now() - t0) / 1000, pts = r.pts ?? points(it.task, r); r.help = help?.level || 0;
    log.push([it.task, pts, spec.pts, r.help]);
    if (r.help === 3) r = { ...r, correct: false, conf: 2, overconfident: false };   // с открытым решением ответ не засчитывается как свой
    if (!e.again) {
      n++; if (r.correct) right++;
      if (srsOk(it)) grade(it, r, spec); P.logAnswer(r.correct, secs);
      got += pts; max += TOPIC[it.task].pts;
      if (old?.steps) fade.set(it.id, fade.get(it.id) + (r.correct ? 1 : -1));
    }
    streak = r.correct ? streak + 1 : 0;
    let g = r.correct ? 10 + (r.conf === 3 ? 3 : 0) + Math.min(10, streak >= 3 ? 2 * (streak - 2) : 0) : r.part > 0 ? 5 : 2;
    if (TOPIC[it.task].pts >= 3) g *= 2;
    if (P.addXP(g) && !ex) { sfx('level'); toast(`Новое звание: ${P.level().name}!`); }
    gained += g; xpS.textContent = `+${gained} XP`;
    combo.textContent = streak >= 3 ? `🔥 ×${streak}` : '';
    if (!paper && !r.correct && !requeued.has(it.id)) { requeued.add(it.id); queue.splice(Math.min(queue.length, k + 4), 0, { item: it, again: true }); }
    k++; scrollTo(0, 0); if (paper) resume.set(rk, { k, n, right, got, max, log });
  }
  resume.delete(rk);
  bar.firstChild.style.width = '100%';
  playing = false;
  const f1 = P.forecast(ITEMS);
  const note = helpNote(log.map(x => x[0]), log.map(x => x[3]));
  if (paper) L.results.set(paper, { p: got, max, at: Date.now() });
  P.queueSend(ITEMS, { mode: paper ? `${mode}. ${note}`.trim() : mode, answered: n, correct: right, points: got, max });
  const done = el('div', 'done');
  done.append(el('h2', null, 'Готово'));
  if (paper) done.append(el('p', 'say', `Результат: ${got} из ${max} баллов.`));
  if (n) done.append(el('p', 'say', `Ответов: ${n}, верно с первого раза: ${right} (${Math.round(100 * right / n)} %).${ex ? '' : ` Опыт: +${P.xp() - xp0} XP.`}`));
  done.append(forecastCard(f1.score, f1.grade, true));
  if (f1.score > f0) done.append(el('p', 'meta', `Прогноз вырос на ${f1.score - f0} ${plural(f1.score - f0, 'балл', 'балла', 'баллов')}.`));
  if (note) done.append(el('p', 'meta', note));
  const [send, sent] = paper ? sender(() => [`ОГЭ химия: ${L.title(paper.themes)}, вариант ${paper.v}`, `Результат: ${got} из ${max} баллов (обычный вид)`, `Без помощи: ${log.filter(x => !x[3]).length} из ${log.length} заданий`, '', ...log.map(([t, a, b, h]) => `№ ${t}${h ? ` (${HELP[h]})` : ''}: ${a} из ${b}`), '', `Ответы: ${location.href.split('#')[0].split('?')[0]}${L.href(paper).replace('#hw', '#key')}`].join('\n')) : [];
  done.append(el('div', 'row', send, link('#', 'btn primary', 'На главную'), link('#progress', 'btn', 'Мой прогресс')), sent || '');
  stage.replaceChildren(done);
}
const srsOk = it => byId.has(it.id);
function points(n, r) {
  const p = TOPIC[n].pts;
  if (r.correct) return p;
  if (p === 2 && (r.errors === 1 || r.part >= 0.5)) return 1;
  if (p >= 3) return Math.floor(r.part * p);
  return 0;
}
function grade(it, r, spec) {
  let g;
  if (spec.open) g = r.part >= 0.999 ? 3 : r.part >= 0.6 ? 2 : 1;
  else if (r.correct) g = r.conf === 1 ? 2 : (r.conf === 3 && (srs.card(it.id)?.reps || 0) >= 2 && !r.guided ? 4 : 3);
  else g = r.part >= 0.5 ? 2 : 1;
  srs.grade(it.id, Math.min(g, helpCap(r.help)), { overconfident: !!r.overconfident });
}
function toast(msg) { const t = el('div', 'toast', msg); document.body.append(t); setTimeout(() => t.remove(), 3000); }

// ——— прогресс и отчёт ———
function viewProgress() {
  const snap = P.snapshot(ITEMS);
  const wrap = el('main', 'wrap');
  wrap.append(el('h1', null, 'Прогресс'));
  wrap.append(...progressBody(snap));
  main.replaceChildren(topbar(true), wrap);
}
function progressBody(snap) {
  const out = [];
  out.push(forecastCard(snap.score, snap.grade));
  const mins = Math.round(snap.tot[0] / 60), acc = snap.tot[1] ? Math.round(100 * snap.tot[2] / snap.tot[1]) : 0;
  const daysN = snap.d.length;
  out.push(el('div', 'stats', stat(mins, 'минут всего'), stat(snap.tot[1], 'ответов'), stat(acc + '%', 'верных'), stat(daysN, plural(daysN, 'день', 'дня', 'дней') + ' с занятиями'), ...(oge() ? [] : [stat(snap.xp, 'XP · ' + P.level(snap.xp).name)])));
  // календарь за 6 недель
  out.push(el('h2', null, 'Активность за 6 недель'));
  const cal = el('div', 'cal'); const map = Object.fromEntries(snap.d.map(r => [r[0], r]));
  const now = new Date(snap.at);
  for (let i = 41; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i); const k = today(d); const r = map[k];
    const m = r ? Math.round(r[1] / 60) : 0;
    const c = el('span', 'day l' + (m === 0 ? 0 : m < 10 ? 1 : m < 20 ? 2 : 3)); c.title = `${d.toLocaleDateString('ru-RU')}: ${m} мин${r ? `, ${r[2]} ответов, ${r[3]} верно` : ''}`; cal.append(c);
  }
  out.push(cal, el('p', 'meta', 'Каждый квадрат – день: чем темнее, тем дольше занятие.'));
  out.push(el('h2', null, 'По заданиям'));
  const list = el('div', 'tlist');
  TOPICS.forEach((t, i) => {
    const m = snap.t[i];
    const row = el('div', 'trow' + (snap.seen[i] ? '' : ' fresh'));
    row.innerHTML = `<span class="n">${t.n}</span><span class="nm">${t.title}<small class="meta"> · ${snap.seen[i]}/${snap.total[i]} карточек</small></span><span class="bar"><i style="width:${m}%"></i></span><span class="v">${snap.seen[i] ? m + '%' : '–'}</span>`;
    list.append(row);
  });
  out.push(list);
  const weak = TOPICS.map((t, i) => [t, snap.t[i], snap.seen[i]]).filter(([, m, s]) => s && m < 50).sort((a, b) => a[1] - b[1]).slice(0, 5);
  if (weak.length) out.push(el('p', 'say', 'Стоит подтянуть: ' + weak.map(([t]) => `№${t.n} ${t.title}`).join(', ') + '.'));
  return out;
}
const stat = (v, l) => el('div', 'stat', el('b', null, String(v)), el('span', 'meta', l));
function viewReport(snap) {
  const wrap = el('main', 'wrap');
  if (!snap) { wrap.append(el('p', 'say', 'Ссылка на отчёт повреждена.')); main.replaceChildren(topbar(true), wrap); return; }
  wrap.append(el('div', 'banner', `Отчёт ученика${snap.name ? ': ' + snap.name : ''} · ${new Date(snap.at).toLocaleString('ru-RU', { dateStyle: 'long', timeStyle: 'short' })} · только просмотр`));
  wrap.append(...progressBody(snap));
  const pre = el('pre', 'reporttext', P.reportText(snap)); wrap.append(pre);
  main.replaceChildren(topbar(true), wrap);
}

// ——— настройки ———
function openSettings() {
  const s = getSettings(), d = el('dialog', 'settings');
  d.innerHTML = `<form method="dialog"><h2>Настройки</h2>
    <label>Вид <select name="look"><option value="oge">Как на ОГЭ</option><option value="classic">Обычный</option></select></label>
    <label>Длина тренировки <select name="minutes"><option value="10">10 минут</option><option value="15">15 минут</option><option value="20">20 минут</option><option value="30">30 минут</option></select></label>
    <label>Тема <select name="theme"><option value="auto">Как в системе</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select></label>
    <label class="check"><input type="checkbox" name="sound"> Звуки</label>
    <label class="check hookline"><input type="checkbox" name="send" checked> Отправлять результаты учителю</label>
    <p class="row"><button class="btn primary" value="save">Готово</button></p></form>`;
  const f = d.querySelector('form'), g = n => f.elements[n];
  g('look').value = s.style; g('minutes').value = s.minutes; g('theme').value = s.theme; g('sound').checked = s.sound; if (!s.hook) d.querySelector('.hookline').remove();
  d.addEventListener('close', () => {
    d.remove(); if (!d.returnValue) return;
    setSettings({ style: g('look').value, minutes: +g('minutes').value, theme: g('theme').value, sound: g('sound').checked, ...(s.hook && !g('send').checked ? { hook: '' } : {}) });
    applyTheme(); if (!playing || g('look').value !== s.style) route(); P.flush();
  });
  document.body.append(d); d.showModal();
}

// ——— офлайн и установка ———
function registerSW() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const had = !!navigator.serviceWorker.controller; let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || reloading || playing) return; reloading = true; location.reload(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(e => console.warn('SW', e));
}

route(); P.flush(); registerSW();
