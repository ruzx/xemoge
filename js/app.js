// Одностраничное приложение: главная (#), тренировка (#play, #play/t/N, #mock/1, #mock/2), задание (#t/N),
// справочник (#ref), прогресс (#progress), отчёт по ссылке (#r=…).
import { ITEMS } from './data/gen.js';
import { TOPICS, TOPIC, ORDER, MAX, GRADE } from './data/topics.js';
import { ELEMENTS, EL, SOL, SOL_CATIONS, ACTIVITY, INDICATORS, shells, mainGroup, ROMAN } from './data/chem.js';
import * as srs from './core/srs.js';
import { buildSession, buildTopic, buildMock, started, fade } from './core/session.js';
import * as P from './core/progress.js';
import { store, getSettings, setSettings, applyTheme, exportAll, importAll, resetAll } from './core/storage.js';
import { el, button, $, fm, today } from './core/dom.js';
import { RUN, runPrinciple, rich, atomSVG } from './games.js';
import { sfx } from './sfx.js';

applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
const main = $('#main');
const byId = new Map(ITEMS.map(i => [i.id, i]));
let playing = false;

addEventListener('hashchange', route);
addEventListener('online', () => P.flush());

function route() {
  const h = location.hash.slice(1);
  document.body.classList.toggle('playing', /^(play|mock)/.test(h)); playing = false; play.token = null;
  scrollTo(0, 0);
  if (h.startsWith('r=')) return viewReport(P.readReport(h.slice(2)));
  if (h === 'play') return play(buildSession(ITEMS, getSettings()), 'day');
  if (h.startsWith('play/t/')) return play(buildTopic(ITEMS, +h.split('/')[2]), 'topic');
  if (h.startsWith('mock/')) return play(buildMock(ITEMS, +h.split('/')[1]), 'mock' + h.split('/')[1]);
  if (h.startsWith('t/')) return viewTopic(+h.split('/')[1]);
  if (h === 'ref') return viewRef();
  if (h === 'progress') return viewProgress();
  viewHome();
}

// ——— шапка ———
function topbar(back) {
  const lv = P.level();
  const bar = el('header', 'topbar');
  if (back) { const a = el('a', 'btn ghost icon', '←'); a.href = '#'; a.setAttribute('aria-label', 'На главную'); bar.append(a); }
  const brand = el('a', 'brand'); brand.href = '#'; brand.innerHTML = '<img src="icons/icon.svg" alt="" width="30" height="30"><b>ХимОГЭ</b>'; bar.append(brand);
  bar.append(el('span', 'grow'));
  const lvl = el('a', 'lvl'); lvl.href = '#progress'; lvl.title = `${P.xp()} XP`;
  lvl.append(el('span', 'lvname', lv.name), el('span', 'xpbar', el('i')));
  lvl.querySelector('i').style.width = Math.round(lv.pct * 100) + '%';
  bar.append(lvl, button('⚙', 'btn ghost icon', openSettings));
  bar.lastChild.setAttribute('aria-label', 'Настройки');
  return bar;
}
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };

// ——— главная ———
function viewHome() {
  const f = P.forecast(ITEMS); const s = getSettings();
  const next = ORDER.find(n => !started(ITEMS, n));
  const wrap = el('main', 'wrap');
  const start = el('a', 'start'); start.href = '#play';
  start.innerHTML = `<span class="play">▶</span><span><b>Тренировка дня</b><span class="meta">≈ ${s.minutes} мин${next ? ` · новое: задание ${next}, «${TOPIC[next].title}»` : ' · повторение и слабые места'}</span></span>`;
  wrap.append(start);
  wrap.append(forecastCard(f.score, f.grade));
  wrap.append(el('div', 'row tiles2',
    link('#mock/1', 'btn', '📝 Пробный вариант: часть 1'), link('#mock/2', 'btn', '🧪 Часть 2 (задания 20–23)'),
    link('#ref', 'btn', '📚 Справочник'), link('#progress', 'btn', '📈 Прогресс и отчёт')));
  wrap.append(el('h2', null, 'Карта заданий'));
  wrap.append(el('p', 'meta', 'Цвет и процент показывают, насколько уверенно решается задание сейчас. Нажми на задание, чтобы прочитать принцип и потренировать только его.'));
  wrap.append(taskMap(f.per));
  wrap.append(el('p', 'meta foot', 'Структура и баллы — по спецификации ФИПИ ОГЭ 2026 (химия). Прогресс хранится только в этом браузере.'));
  main.replaceChildren(topbar(), wrap);
}
const link = (href, cls, text) => { const a = el('a', cls, text); a.href = href; return a; };
function forecastCard(score, grade, small) {
  const c = el('div', 'card forecast');
  c.innerHTML = `<div class="fc-top"><span class="meta">Прогноз на ОГЭ</span><span class="fc-score"><b>${score}</b> / ${MAX}</span>${score ? `<span class="grade g${grade}">«${grade}»</span>` : '<span class="meta">начни тренировку — появится прогноз</span>'}</div>
    <div class="scale"><i style="width:${Math.round(100 * score / MAX)}%"></i>${[10, 21, 31].map(v => `<span class="tick" style="left:${100 * v / MAX}%"><em>${v}</em></span>`).join('')}</div>
    ${small ? '' : `<p class="meta">«3» — от 10 баллов, «4» — от 21, «5» — от 31. Прогноз растёт, когда задания решаются верно и без долгих перерывов.</p>`}`;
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
  const tip = el('p', 'tip'); tip.innerHTML = '💡 ' + rich(t.tip); card.append(tip);
  wrap.append(card);
  const all = ITEMS.filter(i => i.task === n), seen = all.filter(i => srs.seen(i.id)).length;
  wrap.append(el('p', 'meta', `Владение: ${Math.round(P.mastery(ITEMS, n) * 100)} % · встречено ${seen} из ${all.length} ${plural(all.length, 'карточки', 'карточек', 'карточек')}.`));
  wrap.append(el('div', 'row', link(`#play/t/${n}`, 'btn primary', '▶ Тренировать это задание'), link('#', 'btn ghost', 'На главную')));
  main.replaceChildren(topbar(true), wrap);
}

// ——— тренировка ———
async function play(queue, mode) {
  playing = true;
  const token = Symbol(); play.token = token;
  queue = queue.filter(e => e.learn || e.item);
  const bar = el('div', 'progress', el('div', 'pbar'));
  const top = el('header', 'topbar'); const x = link('#', 'btn ghost icon', '✕'); x.setAttribute('aria-label', 'Закончить');
  const combo = el('span', 'combo'); const xpS = el('span', 'xpgain', '+0 XP');
  top.append(x, bar, combo, xpS);
  const stage = el('main', 'wrap task');
  main.replaceChildren(top, stage);
  const f0 = P.forecast(ITEMS).score, xp0 = P.xp();
  let k = 0, n = 0, right = 0, streak = 0, gained = 0; const requeued = new Set(); const mockRes = [];
  if (!queue.length) stage.append(el('p', 'say', 'Сейчас нечего повторять — загляни завтра или выбери задание на карте.'));
  while (k < queue.length) {
    if (play.token !== token) return;
    bar.firstChild.style.width = (100 * k / queue.length) + '%';
    const e = queue[k];
    window.__xem = { entry: e, k };
    if (e.learn) { await runPrinciple(stage, e.learn); k++; continue; }
    const it = e.item;
    let spec = null; try { spec = it.make(); } catch (err) { console.error(it.id, err); }
    if (!spec) { k++; continue; }
    window.__xem.spec = spec;
    const ctx = { task: it.task, again: e.again, level: mode.startsWith('mock') ? 3 : fade.get(it.id) };
    const t0 = Date.now();
    const r = await RUN[spec.type](stage, spec, ctx);
    if (play.token !== token) return;
    const secs = (Date.now() - t0) / 1000;
    if (!e.again) {
      n++; if (r.correct) right++;
      grade(it, r, spec); P.logAnswer(r.correct, secs);
      if (spec.steps) fade.set(it.id, fade.get(it.id) + (r.correct ? 1 : -1));
    }
    streak = r.correct ? streak + 1 : 0;
    let g = r.correct ? 10 + (r.conf === 3 ? 3 : 0) + Math.min(10, streak >= 3 ? 2 * (streak - 2) : 0) : r.part > 0 ? 5 : 2;
    if (TOPIC[it.task].pts >= 3) g *= 2;
    if (P.addXP(g)) { sfx('level'); toast(`Новое звание: ${P.level().name}!`); }
    gained += g; xpS.textContent = `+${gained} XP`;
    combo.textContent = streak >= 3 ? `🔥 ×${streak}` : '';
    if (mode.startsWith('mock')) mockRes.push({ n: it.task, pts: points(it.task, r) });
    else if (!r.correct && !requeued.has(it.id)) { requeued.add(it.id); queue.splice(Math.min(queue.length, k + 4), 0, { item: it, again: true }); }
    k++; scrollTo(0, 0);
  }
  bar.firstChild.style.width = '100%';
  playing = false;
  const f1 = P.forecast(ITEMS);
  P.queueSend(ITEMS, { mode, answered: n, correct: right, ...(mockRes.length ? { mockPoints: mockRes.reduce((a, r) => a + r.pts, 0) } : {}) });
  const done = el('div', 'done');
  done.append(el('div', 'big-emoji', n && right / n >= 0.8 ? '🏆' : '⚗️'), el('h2', null, 'Тренировка завершена!'));
  if (mockRes.length) {
    const got = mockRes.reduce((a, r) => a + r.pts, 0), max = mockRes.reduce((a, r) => a + TOPIC[r.n].pts, 0);
    done.append(el('p', 'say', `Пробный вариант: ${got} из ${max} баллов.`));
    const tbl = el('div', 'mockres'); for (const r of mockRes) tbl.append(el('span', r.pts === TOPIC[r.n].pts ? 'ok' : r.pts ? 'part' : 'bad', `№${r.n}: ${r.pts}/${TOPIC[r.n].pts}`)); done.append(tbl);
  }
  if (n) done.append(el('p', 'say', `Ответов: ${n}, верно с первого раза: ${right} (${Math.round(100 * right / n)} %). Опыт: +${P.xp() - xp0} XP.`));
  done.append(forecastCard(f1.score, f1.grade, true));
  if (f1.score > f0) done.append(el('p', 'meta', `Прогноз вырос на ${f1.score - f0} ${plural(f1.score - f0, 'балл', 'балла', 'баллов')}.`));
  done.append(el('div', 'row', link('#', 'btn primary', 'На главную'), link('#progress', 'btn', 'Прогресс')));
  stage.replaceChildren(done);
}
function points(n, r) {
  const p = TOPIC[n].pts;
  if (r.correct) return p;
  if (p === 2 && (r.errors === 1 || r.part >= 0.5)) return 1;
  if (p >= 3) return Math.floor(r.part * p);
  return 0;
}
function grade(it, r, spec) {
  let g;
  if (spec.type === 'steps') g = r.part >= 0.999 ? 3 : r.part >= 0.6 ? 2 : 1;
  else if (r.correct) g = r.conf === 1 ? 2 : (r.conf === 3 && (srs.card(it.id)?.reps || 0) >= 2 && !r.guided ? 4 : 3);
  else g = r.part >= 0.5 ? 2 : 1;
  srs.grade(it.id, g, { overconfident: !!r.overconfident });
}
function toast(msg) { const t = el('div', 'toast', msg); document.body.append(t); setTimeout(() => t.remove(), 3000); }

// ——— справочник ———
function viewRef() {
  const wrap = el('main', 'wrap wide');
  wrap.append(el('h1', null, 'Справочник'), el('p', 'meta', 'Такие же таблицы выдают на экзамене. Нажми на элемент — увидишь строение атома.'));
  wrap.append(el('h2', null, 'Периодическая система'));
  const pt = el('div', 'ptable');
  for (const e of ELEMENTS) {
    const b = button('', `pel ${e.type}`); b.style.gridColumn = e.group; b.style.gridRow = e.period;
    b.innerHTML = `<small>${e.z}</small><b>${e.s}</b><small>${String(e.A).replace('.', ',')}</small><span>${e.name}</span>`;
    b.addEventListener('click', () => showEl(e)); pt.append(b);
  }
  for (let g = 1; g <= 18; g++) { const h = el('span', 'gh', String(g)); h.style.gridColumn = g; h.style.gridRow = 7; pt.append(h); }
  const scroller = el('div', 'scroll', pt); wrap.append(scroller);
  const info = el('div', 'card elinfo'); info.hidden = true; wrap.append(info);
  function showEl(e) {
    const sh = shells(e.z), g = mainGroup(e);
    info.hidden = false;
    info.innerHTML = `<h3>${e.s} — ${e.name}</h3><p>Z = ${e.z}, Ar = ${String(e.A).replace('.', ',')}, ${e.period}-й период, группа ${e.group}${g ? ` (${ROMAN[g]}A)` : ' (побочная подгруппа)'}, ${e.type === 'm' ? 'металл' : e.type === 'n' ? 'неметалл' : 'благородный газ'}${e.en ? `, ЭО ${String(e.en).replace('.', ',')}` : ''}.</p>` +
      (sh ? `<p>Электроны по слоям: ${sh.join(', ')}</p><div class="pic">${atomSVG(sh, e.z)}</div>` : '');
    info.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  wrap.append(el('h2', null, 'Растворимость в воде'));
  const tb = el('table', 'sol'); const hr = el('tr', null, el('th'));
  SOL_CATIONS.forEach(c => { const th = el('th'); th.textContent = fm(c); hr.append(th); }); tb.append(hr);
  for (const [an, row] of Object.entries(SOL)) {
    const tr = el('tr'); const th = el('th'); th.textContent = fm(an); tr.append(th);
    row.split(' ').forEach(v => tr.append(el('td', 's' + ({ 'Р': 'r', 'М': 'm', 'Н': 'n', '—': 'x' }[v]), v))); tb.append(tr);
  }
  wrap.append(el('div', 'scroll', tb), el('p', 'meta', 'Р — растворимо, М — малорастворимо, Н — нерастворимо, «—» — не существует или разлагается водой. В разных изданиях отдельные клетки могут отличаться: на экзамене смотри выданную таблицу.'));
  wrap.append(el('h2', null, 'Ряд активности металлов'));
  const act = el('div', 'act'); ACTIVITY.forEach(s => act.append(el('span', s === 'H' ? 'h' : '', s === 'H' ? '(H₂)' : s))); wrap.append(act);
  wrap.append(el('p', 'meta', 'Металлы левее водорода вытесняют его из разбавленных кислот (кроме HNO₃). Каждый металл вытесняет из раствора соли металлы, стоящие правее.'));
  wrap.append(el('h2', null, 'Индикаторы'));
  const it = el('table', 'sol ind'); it.append(el('tr', null, el('th', null, 'Индикатор'), el('th', null, 'кислая'), el('th', null, 'нейтральная'), el('th', null, 'щелочная')));
  INDICATORS.forEach(r => it.append(el('tr', null, ...r.map((c, i) => el(i ? 'td' : 'th', null, c))))); wrap.append(it);
  main.replaceChildren(topbar(true), wrap);
}

// ——— прогресс и отчёт ———
function viewProgress() {
  const snap = P.snapshot(ITEMS);
  const wrap = el('main', 'wrap');
  wrap.append(el('h1', null, 'Прогресс'));
  wrap.append(...progressBody(snap));
  wrap.append(el('h2', null, 'Отчёт для родителей или учителя'));
  wrap.append(el('p', 'meta', 'Ссылка открывает этот же отчёт на любом устройстве (только просмотр). Данные зашиты в саму ссылку и никуда не загружаются.'));
  const link1 = P.reportLink(snap);
  const status = el('p', 'meta');
  wrap.append(el('div', 'row',
    button('📤 Отправить отчёт', 'btn primary', async () => {
      const text = P.reportText(snap) + '\n\nПодробно: ' + link1;
      if (navigator.share) { try { await navigator.share({ title: 'ХимОГЭ — отчёт', text }); return; } catch { /* отмена */ } }
      copy(text, status);
    }),
    button('Скопировать текст', 'btn', () => copy(P.reportText(snap) + '\n\nПодробно: ' + link1, status))), status);
  const s = getSettings();
  wrap.append(el('p', 'meta', s.hook ? `Автоотправка включена: после каждой тренировки сводка уходит в таблицу.${store.get('outbox', []).length ? ` В очереди: ${store.get('outbox', []).length}.` : ''}` : 'Автоотправка выключена. Её можно включить в настройках (⚙ → «Адрес для автоотчёта»).'));
  main.replaceChildren(topbar(true), wrap);
}
function copy(text, status) {
  (navigator.clipboard?.writeText(text) || Promise.reject()).then(() => { status.textContent = 'Скопировано. Вставь в мессенджер или письмо.'; })
    .catch(() => { const ta = el('textarea', 'copybox'); ta.value = text; status.replaceChildren('Выдели и скопируй:', ta); ta.select(); });
}
function progressBody(snap) {
  const out = [];
  out.push(forecastCard(snap.score, snap.grade));
  const mins = Math.round(snap.tot[0] / 60), acc = snap.tot[1] ? Math.round(100 * snap.tot[2] / snap.tot[1]) : 0;
  const daysN = snap.d.length;
  out.push(el('div', 'stats', stat(mins, 'минут всего'), stat(snap.tot[1], 'ответов'), stat(acc + '%', 'верных'), stat(daysN, plural(daysN, 'день', 'дня', 'дней') + ' с занятиями'), stat(snap.xp, 'XP · ' + P.level(snap.xp).name)));
  // календарь за 6 недель
  out.push(el('h2', null, 'Активность за 6 недель'));
  const cal = el('div', 'cal'); const map = Object.fromEntries(snap.d.map(r => [r[0], r]));
  const now = new Date(snap.at);
  for (let i = 41; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i); const k = today(d); const r = map[k];
    const m = r ? Math.round(r[1] / 60) : 0;
    const c = el('span', 'day l' + (m === 0 ? 0 : m < 10 ? 1 : m < 20 ? 2 : 3)); c.title = `${d.toLocaleDateString('ru-RU')}: ${m} мин${r ? `, ${r[2]} ответов, ${r[3]} верно` : ''}`; cal.append(c);
  }
  out.push(cal, el('p', 'meta', 'Каждый квадрат — день: чем темнее, тем дольше занятие (до 10, 20 и больше минут). Наведи или нажми, чтобы увидеть детали.'));
  out.push(el('h2', null, 'По заданиям'));
  const list = el('div', 'tlist');
  TOPICS.forEach((t, i) => {
    const m = snap.t[i];
    const row = el('div', 'trow' + (snap.seen[i] ? '' : ' fresh'));
    row.innerHTML = `<span class="n">${t.n}</span><span class="nm">${t.title}<small class="meta"> · ${snap.seen[i]}/${snap.total[i]} карточек</small></span><span class="bar"><i style="width:${m}%"></i></span><span class="v">${snap.seen[i] ? m + '%' : '—'}</span>`;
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
  const s = getSettings();
  const d = el('dialog', 'settings');
  d.innerHTML = `<form method="dialog"><h2>Настройки</h2>
    <label>Имя ученика (для отчёта) <input name="name" maxlength="40"></label>
    <label>Длина тренировки <select name="minutes"><option value="10">10 минут</option><option value="15">15 минут</option><option value="20">20 минут</option><option value="30">30 минут</option></select></label>
    <label>Порядок <select name="start"><option value="order">С основ: новые задания по одному</option><option value="all">Быстрее: по два новых задания</option></select></label>
    <label>Тема <select name="theme"><option value="auto">Как в системе</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select></label>
    <label class="check"><input type="checkbox" name="sound"> Звуки</label>
    <label>Адрес для автоотчёта (необязательно) <input name="hook" type="url" placeholder="https://script.google.com/macros/s/…/exec"></label>
    <p class="meta">Если указать адрес веб-приложения Google Apps Script, после каждой тренировки сюда уходит короткая сводка (без интернета — позже). Инструкция — в файле «Автоотчёт для родителей.md».</p>
    <p class="row"><button type="button" class="btn ghost" data-a="export">Сохранить прогресс в файл</button>
      <label class="btn ghost">Загрузить из файла<input type="file" accept=".json" hidden data-a="import"></label>
      <button type="button" class="btn ghost" data-a="reset">Сбросить прогресс</button></p>
    <p class="row"><button class="btn primary" value="save">Готово</button></p></form>`;
  const f = d.querySelector('form');
  f.name.value = s.name; f.minutes.value = s.minutes; f.start.value = s.start; f.theme.value = s.theme; f.sound.checked = s.sound; f.hook.value = s.hook;
  d.addEventListener('close', () => {
    setSettings({ name: f.name.value.trim(), minutes: +f.minutes.value, start: f.start.value, theme: f.theme.value, sound: f.sound.checked, hook: f.hook.value.trim() });
    applyTheme(); d.remove(); if (!playing) route(); P.flush();
  });
  d.querySelector('[data-a=export]').addEventListener('click', () => {
    const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(exportAll())], { type: 'application/json' })); a.download = `himoge-progress-${today()}.json`; a.click();
  });
  d.querySelector('[data-a=import]').addEventListener('change', async e => {
    try { importAll(JSON.parse(await e.target.files[0].text())); srs.reload(); alertMsg('Прогресс загружен.'); } catch { alertMsg('Не удалось прочитать файл.'); }
  });
  d.querySelector('[data-a=reset]').addEventListener('click', e => {
    const b = e.target; if (b.dataset.sure) { resetAll(); srs.reload(); b.textContent = 'Сброшено'; } else { b.dataset.sure = 1; b.textContent = 'Точно сбросить? Нажми ещё раз'; }
  });
  document.body.append(d); d.showModal();
  function alertMsg(m) { f.querySelector('.meta').textContent = m; }
}

// ——— офлайн и установка ———
function registerSW() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const had = !!navigator.serviceWorker.controller; let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || reloading || playing) return; reloading = true; location.reload(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(e => console.warn('SW', e));
}

route(); P.flush(); registerSW();
