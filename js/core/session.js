// Собирает тренировку дня: сначала то, что пора повторить (самое забытое — раньше), затем новое задание
// блоком (принцип → 3 вопроса), новые карточки уже начатых заданий, слабые места и смешанное повторение.
// Повторение перемешано так, чтобы одно задание не шло два раза подряд (интерливинг).
import * as srs from './srs.js';
import { store } from './storage.js';
import { shuffle } from './dom.js';
import { ORDER, TOPIC } from '../data/topics.js';

export const started = (items, n) => items.some(i => i.task === n && srs.seen(i.id));
function interleave(list) {
  const out = [], pool = [...list];
  while (pool.length) {
    const last = out[out.length - 1];
    let k = pool.findIndex(e => !last || e.item.task !== last.item.task);
    if (k < 0) k = 0;
    out.push(pool.splice(k, 1)[0]);
  }
  return out;
}
const cost = e => e.learn ? 60 : e.item.secs;

export function buildSession(items, settings, now = Date.now()) {
  const budget = settings.minutes * 60;
  let used = 0;
  const reviews = [], block = [], inQ = new Set();
  const take = (arr, e) => { arr.push(e); used += cost(e); if (e.item) inQ.add(e.item.id); };

  const due = items.filter(i => srs.seen(i.id) && srs.isDue(i.id, now)).sort((a, b) => srs.R(a.id, now) - srs.R(b.id, now));
  for (const i of due) { if (used > budget * 0.55) break; take(reviews, { item: i }); }

  // новое задание (одно; при 20 минутах — до двух), в порядке изучения или все сразу
  const fresh = ORDER.filter(n => !started(items, n));
  const nNew = settings.start === 'all' ? 2 : settings.minutes >= 20 ? 2 : 1;
  const intro = fresh.slice(0, nNew);
  for (const n of intro) {
    if (used > budget * 0.85) break;
    block.push({ learn: n }); used += 60;
    for (const i of shuffle(items.filter(i => i.task === n)).slice(0, 3)) take(block, { item: i });
  }
  // новые карточки начатых заданий: по 1–2 на задание, сначала задания с меньшим охватом
  const startedT = ORDER.filter(n => started(items, n));
  const cover = n => { const all = items.filter(i => i.task === n); return all.filter(i => srs.seen(i.id)).length / all.length; };
  for (const n of [...startedT].sort((a, b) => cover(a) - cover(b))) {
    if (used > budget * 0.9) break;
    for (const i of shuffle(items.filter(i => i.task === n && !srs.seen(i.id) && !inQ.has(i.id))).slice(0, TOPIC[n].pts >= 2 ? 2 : 1)) take(reviews, { item: i });
  }
  // слабые места: ошибки и уверенные ошибки
  const weak = items.filter(i => !inQ.has(i.id) && srs.seen(i.id) && ((srs.card(i.id).lapses || 0) + (srs.card(i.id).oc || 0)) > 0)
    .sort((a, b) => srs.R(a.id, now) - srs.R(b.id, now));
  for (const i of weak) { if (used > budget) break; take(reviews, { item: i }); }
  // оставшееся время: самое давно повторённое
  const extra = items.filter(i => !inQ.has(i.id) && srs.seen(i.id)).sort((a, b) => srs.R(a.id, now) - srs.R(b.id, now));
  for (const i of extra) { if (used > budget * 0.9) break; take(reviews, { item: i }); }

  const mixed = interleave(shuffle(reviews));
  return [...mixed.slice(0, 2), ...block, ...mixed.slice(2)];
}

/** тренировка одного задания: принцип (если новое или по желанию) + до 8 вопросов */
export function buildTopic(items, n, now = Date.now()) {
  const all = items.filter(i => i.task === n);
  const q = [];
  if (!started(items, n)) q.push({ learn: n });
  const due = all.filter(i => srs.seen(i.id) && srs.isDue(i.id, now));
  const fresh = shuffle(all.filter(i => !srs.seen(i.id)));
  const rest = all.filter(i => srs.seen(i.id) && !due.includes(i)).sort((a, b) => srs.R(a.id, now) - srs.R(b.id, now));
  const per = TOPIC[n].pts >= 3 ? 3 : 8;
  for (const i of [...due, ...fresh, ...rest].slice(0, per)) q.push({ item: i });
  return q;
}

/** короткая тренировка по теме: сначала то, что пора повторить, потом новое; по одному заданию каждого номера */
export function buildTheme(items, now = Date.now(), n = 10) {
  const w = i => !srs.seen(i.id) ? 1 : srs.isDue(i.id, now) ? 0 : 2, by = new Map(), out = [];
  for (const i of shuffle(items.filter(i => i.task < 20)).sort((a, b) => w(a) - w(b))) by.set(i.task, [...(by.get(i.task) || []), i]);
  const q = shuffle([...by.values()]);
  while (out.length < n && q.some(l => l.length)) for (const l of q) if (l.length && out.length < n) out.push({ item: l.shift() });
  return out;
}

/** уровень «затухания» подсказок для расчётов: 0, 1 — по шагам, 2+ — только ответ */
export const fade = {
  get: id => store.get('fade', {})[id] ?? 0,
  set(id, v) { const f = store.get('fade', {}); f[id] = Math.max(0, Math.min(3, v)); store.set('fade', f); },
};
