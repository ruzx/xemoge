// Статистика, опыт (XP), прогноз балла ОГЭ, отчёт для родителя (ссылка) и необязательная автоотправка.
import * as srs from './srs.js';
import { store, getSettings } from './storage.js';
import { today } from './dom.js';
import { TOPICS, MAX, GRADE } from '../data/topics.js';

// ——— журнал по дням: {дата: [секунды, ответов, верных]} ———
export function logAnswer(correct, secs) {
  const d = store.get('days', {}); const k = today(); const v = d[k] || [0, 0, 0];
  v[0] += Math.min(secs, 300); v[1]++; if (correct) v[2]++; d[k] = v; store.set('days', d);
}
export const days = () => store.get('days', {});

// ——— опыт и звания (растут только вверх) ———
export const LEVELS = [[0, 'Новичок'], [150, 'Лаборант'], [500, 'Юный химик'], [1000, 'Исследователь'], [1800, 'Химик-аналитик'], [3000, 'Мастер реакций'], [4500, 'Кандидат наук'], [6500, 'Профессор'], [9000, 'Почти Менделеев']];
export const xp = () => store.get('xp', 0);
export function addXP(n) { const before = level(); store.set('xp', xp() + n); return level().i > before.i; }
export function level(v = xp()) {
  let i = 0; while (i + 1 < LEVELS.length && v >= LEVELS[i + 1][0]) i++;
  const [from, name] = LEVELS[i], to = LEVELS[i + 1]?.[0] ?? from;
  return { i, name, from, to, pct: to > from ? (v - from) / (to - from) : 1 };
}

// ——— владение заданием и прогноз ———
/** 0…1: насколько уверенно решается задание сейчас (точность × память × охват) */
export function mastery(items, n, now = Date.now()) {
  const all = items.filter(i => i.task === n), seen = all.filter(i => srs.seen(i.id));
  if (!seen.length) return 0;
  const q = seen.reduce((a, i) => a + (srs.card(i.id).acc ?? 0) * (0.4 + 0.6 * srs.R(i.id, now)), 0) / seen.length;
  const cover = Math.min(1, seen.length / Math.min(all.length, 6));
  return q * cover;
}
export function forecast(items, now = Date.now()) {
  const per = TOPICS.map(t => ({ n: t.n, pts: t.pts, m: mastery(items, t.n, now) }));
  const score = Math.round(per.reduce((a, p) => a + p.m * p.pts, 0));
  return { score, grade: GRADE(score), per };
}

// ——— отчёт ———
export function snapshot(items) {
  const f = forecast(items), d = days(), s = getSettings();
  const keys = Object.keys(d).sort().slice(-42);
  const tot = Object.values(d).reduce((a, v) => [a[0] + v[0], a[1] + v[1], a[2] + v[2]], [0, 0, 0]);
  const cards = srs.all();
  return { v: 1, name: s.name || '', at: Date.now(), score: f.score, grade: f.grade, max: MAX, xp: xp(),
    t: f.per.map(p => Math.round(p.m * 100)),
    seen: TOPICS.map(t => items.filter(i => i.task === t.n && cards[i.id]).length),
    total: TOPICS.map(t => items.filter(i => i.task === t.n).length),
    d: keys.map(k => [k, ...d[k]]), tot };
}
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
export const reportLink = snap => location.href.split('#')[0].split('?')[0] + '#r=' + b64e(JSON.stringify(snap));
/** отчёт приходит из ссылки, поэтому всё приводим к числам и коротким строкам */
export function readReport(hash) {
  try {
    const o = JSON.parse(b64d(hash)), n = x => Math.max(0, Math.round(+x) || 0), list = a => TOPICS.map((_, i) => n(a?.[i]));
    return { v: 1, name: String(o.name || '').slice(0, 40), at: n(o.at) || Date.now(), score: Math.min(MAX, n(o.score)), grade: Math.min(5, Math.max(2, n(o.grade))), max: MAX, xp: n(o.xp), t: list(o.t).map(x => Math.min(100, x)), seen: list(o.seen), total: list(o.total),
      d: (Array.isArray(o.d) ? o.d : []).slice(-42).filter(r => /^\d{4}-\d\d-\d\d$/.test(r?.[0])).map(r => [r[0], n(r[1]), n(r[2]), n(r[3])]), tot: [0, 1, 2].map(i => n(o.tot?.[i])) };
  } catch { return null; }
}

export function reportText(snap) {
  const mins = Math.round(snap.tot[0] / 60), acc = snap.tot[1] ? Math.round(100 * snap.tot[2] / snap.tot[1]) : 0;
  const week = snap.d.filter(([k]) => (Date.now() - new Date(k).getTime()) < 7 * 864e5);
  const wm = Math.round(week.reduce((a, r) => a + r[1], 0) / 60);
  const weak = TOPICS.map((t, i) => [t, snap.t[i]]).filter(([, m]) => m < 50).sort((a, b) => a[1] - b[1]).slice(0, 4);
  return [`ОГЭ химия – отчёт${snap.name ? ' (' + snap.name + ')' : ''} от ${new Date(snap.at).toLocaleDateString('ru-RU')}`,
    `Прогноз: ${snap.score} из ${snap.max} баллов → оценка «${snap.grade}»`,
    `За 7 дней: ${wm} мин, дней с занятиями: ${week.length}. Всего: ${mins} мин, ${snap.tot[1]} ответов, ${acc} % верных.`,
    weak.length ? `Слабые места: ${weak.map(([t, m]) => `№${t.n} ${t.title} (${m} %)`).join('; ')}` : 'Слабых мест нет.'].join('\n');
}

// ——— автоотправка (например, в Google Таблицу через Apps Script). Без сети – ждёт в очереди. ———
export function queueSend(items, extra = {}) {
  const hook = getSettings().hook; if (!hook) return;
  const snap = snapshot(items);
  const last = snap.d[snap.d.length - 1] || [today(), 0, 0, 0];
  const msg = { student: snap.name, date: new Date().toISOString(), score: snap.score, grade: snap.grade, xp: snap.xp,
    todayMin: Math.round(last[1] / 60), todayAnswers: last[2], todayCorrect: last[3], ...extra,
    weak: TOPICS.map((t, i) => [t.n, snap.t[i]]).filter(x => x[1] < 50).map(x => '№' + x[0]).join(' '), report: reportLink(snap) };
  const box = store.get('outbox', []); box.push(msg); store.set('outbox', box.slice(-30));
  flush();
}
export async function flush() {
  const hook = getSettings().hook; const box = store.get('outbox', []);
  if (!hook || !box.length || !navigator.onLine) return;
  const left = [];
  for (const m of box) {
    try { await fetch(hook, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(m) }); }
    catch { left.push(m); }
  }
  store.set('outbox', left);
}

// ——— переход на формат 2027 года: прогресс старых карточек переносится на новые карточки того же задания ———
const OLD_TASK = { 12: 17, 17: 12, 19: 16 };
export function migrate(items) {
  if (store.get('bank', 0) >= 2027) return;
  store.set('bank', 2027);
  const db = store.get('srs', {}), ids = new Set(items.map(i => i.id)), old = Object.keys(db).filter(k => !ids.has(k)); if (!old.length) return;
  store.set('srs_before_2027', db); const next = {}, used = {};
  for (const k of Object.keys(db)) if (ids.has(k)) next[k] = db[k];
  for (const k of old) { const t = +k.match(/^t(\d+)/)?.[1], n = OLD_TASK[t] || t, free = items.filter(i => i.task === n && !next[i.id]); if (free.length && (used[n] = (used[n] || 0) + 1) <= 12) next[free[0].id] = db[k]; }
  store.set('srs', next); srs.reload();
}
