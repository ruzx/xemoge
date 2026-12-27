// Отрисовка всех типов вопросов. Каждый run*(host, spec, opts) возвращает Promise с результатом
// { correct, part (0…1, доля верного), conf (1 наугад · 2 думаю · 3 уверен), overconfident }.
import { el, button, shuffle, rich } from './core/dom.js';
import { TOPIC } from './data/topics.js';
import { sfx } from './sfx.js';

const html = (tag, cls, s) => { const e = el(tag, cls); e.innerHTML = rich(s); return e; };

/** модель атома, как в КИМ: ядро с надписью «+Z», окружности-слои, чёрные точки-электроны */
export function atomSVG(sh, z) {
  const R = 22, step = 22, size = 2 * (R + step * sh.length) + 8, c = size / 2;
  let s = `<svg viewBox="0 0 ${size} ${size}" width="${Math.min(260, size)}" role="img" aria-label="Модель атома: ${sh.join(', ')}">`;
  s += `<circle cx="${c}" cy="${c}" r="${R - 6}" class="nuc"/><text x="${c}" y="${c + 5}" text-anchor="middle" class="nuct">+${z ?? 'Z'}</text>`;
  sh.forEach((n, i) => {
    const r = R + step * (i + 1) - 6;
    s += `<circle cx="${c}" cy="${c}" r="${r}" class="orb"/>`;
    for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + 2 * Math.PI * k / n + i * 0.3; s += `<circle cx="${(c + r * Math.cos(a)).toFixed(1)}" cy="${(c + r * Math.sin(a)).toFixed(1)}" r="5" class="ele"/>`; }
  });
  return s + '</svg>';
}

function head(host, spec, ctx) {
  host.replaceChildren();
  const t = TOPIC[ctx.task];
  const top = el('div', 'qhead', el('span', 'tag', `Задание ${ctx.task}`), el('span', 'meta', t ? t.title : ''));
  if (ctx.again) top.append(el('span', 'tag soft', 'ещё раз'));
  host.append(top);
  host.append(html('h2', 'q', spec.prompt));
  if (spec.sub) host.append(el('div', 'sub', ...spec.sub.map(s => html('p', null, s))));
  if (spec.pic) { const p = el('div', 'pic'); p.innerHTML = atomSVG(spec.pic); host.append(p); }
  if (spec.eq) host.append(html('p', 'eq', spec.eq));
  if (ctx.tools) host.append(ctx.tools);
}

/** Кнопки «Уверен / Думаю / Наугад» (уверенность до проверки), или одна кнопка «Проверить» */
function checkBar(onSubmit, simple) {
  const bar = el('div', 'checkbar');
  if (simple) bar.append(button('Проверить', 'btn primary', () => onSubmit(2)));
  else bar.append(el('span', 'meta', 'Проверить. Насколько уверен?'),
    button('Уверен', 'btn primary', () => onSubmit(3)), button('Думаю, да', 'btn', () => onSubmit(2)), button('Наугад', 'btn ghost', () => onSubmit(1)));
  bar.hidden = true;
  return bar;
}

export function feedback(host, ok, spec, ctx, extra) {
  const fb = el('div', 'fb ' + (ok ? 'ok' : ok === null ? 'part' : 'bad'));
  fb.setAttribute('role', 'status');
  const mark = ok ? '✓ Верно!' : ok === null ? '◐ Частично верно' : '↻ Не совсем';
  fb.append(el('b', 'mark', mark));
  if (extra) fb.append(html('p', null, extra));
  if (spec.explain) fb.append(html('p', null, spec.explain));
  const t = TOPIC[ctx.task];
  if (!ok && t) {
    const d = el('details', 'rule'); d.append(el('summary', null, 'Принцип: ' + t.title), ...t.rule.map(r => html('p', null, r)), html('p', 'tip', t.tip));
    fb.append(d);
  }
  if (!host.classList.contains('part')) ctx.help?.lock();
  host.append(fb);
  sfx(ok ? 'ok' : 'bad');
  return fb;
}

function nextBtn(fb, resolve, res, label = 'Дальше') {
  const b = button(label + ' →', 'btn primary next', () => resolve(res));
  fb.append(el('div', 'row', b)); b.focus({ preventScroll: true }); fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ——— выбор одного ———
export function runChoice(host, spec, ctx, inner) {
  return new Promise(resolve => {
    if (!inner) head(host, spec, ctx); else host.append(html('h3', 'q', spec.prompt));
    const opts = spec.fixed ? spec.options : shuffle(spec.options);
    const list = el('div', 'opts'); let pickd = null;
    const bar = checkBar(submit, inner);
    opts.forEach((o, i) => {
      const b = button('', 'opt'); b.innerHTML = `<span class="k">${i + 1}</span><span>${rich(o.t)}</span>`;
      b._ok = !!o.ok;
      b.addEventListener('click', () => { if (b.disabled) return; pickd = o; list.querySelectorAll('.opt').forEach(x => x.classList.toggle('picked', x === b)); bar.hidden = false; });
      o._b = b; list.append(b);
    });
    host.append(list, bar);
    keys(n => opts[n - 1]?._b.click(), () => !bar.hidden && submit(inner ? 2 : 3));
    function submit(c) {
      unkeys(); bar.remove(); list.querySelectorAll('.opt').forEach(b => { b.disabled = true; });
      const ok = !!pickd.ok;
      pickd._b.classList.add(ok ? 'is-ok' : 'is-bad'); opts.find(o => o.ok)._b.classList.add('is-ok');
      const fb = feedback(host, ok, spec, ctx, !ok && pickd.why ? 'Ты выбрал: ' + pickd.why + '.' : '');
      const res = { correct: ok, part: ok ? 1 : 0, conf: c, overconfident: !ok && c === 3 };
      if (inner) resolve(res); else nextBtn(fb, resolve, res);
    }
  });
}

// ——— выберите два ———
export function runMulti(host, spec, ctx, inner) {
  return new Promise(resolve => {
    if (!inner) head(host, spec, ctx); else host.append(html('h3', 'q', spec.prompt));
    const opts = spec.fixed ? spec.options : shuffle(spec.options); const sel = new Set();
    const list = el('div', 'opts'); const bar = checkBar(submit, inner);
    const hint = el('p', 'meta', spec.need ? `Отметь ${spec.need} варианта.` : 'Верных ответов может быть один или несколько.');
    opts.forEach((o, i) => {
      const b = button('', 'opt multi'); b.innerHTML = `<span class="k">${i + 1}</span><span>${rich(o.t)}</span>`;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => { if (b.disabled) return; sel.has(o) ? sel.delete(o) : sel.add(o); b.classList.toggle('picked', sel.has(o)); b.setAttribute('aria-pressed', sel.has(o)); bar.hidden = spec.need ? sel.size !== spec.need : !sel.size; });
      o._b = b; list.append(b);
    });
    host.append(hint, list, bar);
    keys(n => opts[n - 1]?._b.click(), () => !bar.hidden && submit(inner ? 2 : 3));
    function submit(c) {
      unkeys(); bar.remove(); hint.remove(); list.querySelectorAll('.opt').forEach(b => { b.disabled = true; });
      const need = spec.need || opts.filter(o => o.ok).length, right = Math.max(0, [...sel].filter(o => o.ok).length - (spec.need ? 0 : [...sel].filter(o => !o.ok).length));
      opts.forEach(o => { if (o.ok) o._b.classList.add('is-ok'); else if (sel.has(o)) o._b.classList.add('is-bad'); });
      const ok = right === need;
      const fb = feedback(host, ok ? true : right ? null : false, spec, ctx);
      const res = { correct: ok, part: right / need, conf: c, overconfident: !ok && c === 3 };
      if (inner) resolve(res); else nextBtn(fb, resolve, res);
    }
  });
}

// ——— соответствие ———
export function runMatch(host, spec, ctx, inner) {
  return new Promise(resolve => {
    if (!inner) head(host, spec, ctx); else host.append(html('h3', 'q', spec.prompt));
    const L = ['А', 'Б', 'В', 'Г'];
    const ans = spec.left.map(() => null);
    const table = el('div', 'match');
    const bar = checkBar(submit, inner);
    const rows = spec.left.map((l, i) => {
      const row = el('div', 'mrow');
      const lab = el('div', 'mleft'); lab.innerHTML = `<span class="k">${L[i]}</span><span>${rich(l.t)}</span>`;
      const chips = el('div', 'mchips');
      spec.right.forEach((r, j) => {
        const c = button('', 'chip'); c.innerHTML = `<span class="k">${j + 1}</span><span>${rich(r)}</span>`;
        c.setAttribute('aria-label', `${L[i]}: вариант ${j + 1}`);
        c.addEventListener('click', () => { if (c.disabled) return; ans[i] = j; chips.querySelectorAll('.chip').forEach((x, k) => x.classList.toggle('picked', k === j)); bar.hidden = ans.some(a => a === null); });
        chips.append(c);
      });
      row.append(lab, chips); table.append(row);
      return chips;
    });
    host.append(table, bar);
    keys(null, () => !bar.hidden && submit(inner ? 2 : 3));
    function submit(c) {
      unkeys(); bar.remove(); table.querySelectorAll('.chip').forEach(b => { b.disabled = true; });
      let right = 0;
      spec.left.forEach((l, i) => {
        const ch = rows[i].querySelectorAll('.chip');
        if (ans[i] === l.a) { right++; ch[ans[i]].classList.add('is-ok'); } else { ch[ans[i]].classList.add('is-bad'); ch[l.a].classList.add('is-ok'); }
      });
      const n = spec.left.length, ok = right === n;
      const fb = feedback(host, ok ? true : right ? null : false, spec, ctx, ok ? '' : `Верно ${right} из ${n}. Ответ: ${spec.left.map((l, i) => L[i] + '–' + (l.a + 1)).join(', ')}.`);
      const res = { correct: ok, part: right / n, errors: n - right, conf: c, overconfident: !ok && c === 3 };
      if (inner) resolve(res); else nextBtn(fb, resolve, res);
    }
  });
}

// ——— последовательность (нажимай по порядку) ———
export function runOrder(host, spec, ctx) {
  return new Promise(resolve => {
    head(host, spec, ctx);
    const shown = spec.shown || shuffle(spec.items); const seq = [];
    const out = el('div', 'seq'); const list = el('div', 'opts row3');
    const bar = checkBar(submit);
    const redraw = () => { out.replaceChildren(...seq.map((s, i) => { const b = button('', 'chip picked'); b.innerHTML = `${i + 1}. ${rich(s)}`; b.addEventListener('click', () => { seq.splice(i, 1); sync(); }); return b; })); if (!seq.length) out.append(el('span', 'meta', 'Нажимай по порядку…')); };
    const sync = () => { list.querySelectorAll('.opt').forEach(b => { b.classList.toggle('used', seq.includes(b._v)); }); redraw(); bar.hidden = seq.length !== spec.items.length; };
    shown.forEach((s, i) => { const b = button('', 'opt'); b.innerHTML = `<span class="k">${i + 1}</span><span>${rich(s)}</span>`; b._v = s; b.addEventListener('click', () => { if (b.disabled || seq.includes(s)) return; seq.push(s); sync(); }); list.append(b); });
    host.append(list, out, bar); redraw();
    keys(n => list.querySelectorAll('.opt')[n - 1]?.click(), () => !bar.hidden && submit(3));
    function submit(c) {
      unkeys(); bar.remove(); list.querySelectorAll('.opt').forEach(b => { b.disabled = true; }); out.querySelectorAll('.chip').forEach(b => { b.disabled = true; });
      const ok = seq.every((s, i) => s === spec.items[i]);
      out.querySelectorAll('.chip').forEach((b, i) => b.classList.add(seq[i] === spec.items[i] ? 'is-ok' : 'is-bad'));
      const fb = feedback(host, ok, spec, ctx);
      nextBtn(fb, resolve, { correct: ok, part: ok ? 1 : 0, conf: c, overconfident: !ok && c === 3 });
    }
  });
}

// ——— число ———
const parseNum = s => parseFloat(String(s).replace(',', '.').replace(/\s/g, ''));
function numInput(unit) {
  const wrap = el('label', 'numin'); const inp = el('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off';
  wrap.append(inp, el('span', 'unit', unit || '')); return [wrap, inp];
}
export function runNumber(host, spec, ctx, inner) {
  return new Promise(async resolve => {
    if (!inner) head(host, spec, ctx); else host.append(html('h3', 'q', spec.prompt));
    // фейдинг для расчётных задач: сначала по шагам, потом только ответ
    const guided = spec.steps && (ctx.level ?? 0) < 2;
    if (guided) {
      host.append(el('p', 'meta', 'Решаем по шагам. Можно считать на черновике.'));
      for (const st of spec.steps) {
        const box = el('div', 'stepq'); host.append(box);
        const r = await numStep(box, st.label, st.answer, Math.max(0.006, Math.abs(st.answer) * 0.01), st.unit);
        if (!r) box.append(html('p', 'meta', `Правильно: ${String(Math.round(st.answer * 1000) / 1000).replace('.', ',')} ${st.unit}`));
      }
      host.append(html('h3', 'q', 'Итак, ответ:'));
    }
    const [wrap, inp] = numInput(spec.unit);
    const bar = checkBar(submit, inner);
    inp.addEventListener('input', () => { bar.hidden = !isFinite(parseNum(inp.value)); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !bar.hidden) submit(inner ? 2 : 3); });
    host.append(wrap, bar); setTimeout(() => inp.focus({ preventScroll: true }), 50);
    function submit(c) {
      bar.remove(); inp.disabled = true;
      const v = parseNum(inp.value), ok = Math.abs(v - spec.answer) <= (spec.tol ?? 0) + 1e-9;
      wrap.classList.add(ok ? 'is-ok' : 'is-bad');
      const fb = feedback(host, ok, spec, ctx, ok ? '' : `Правильный ответ: ${String(spec.answer).replace('.', ',')} ${spec.unit || ''}.`);
      const res = { correct: ok, part: ok ? 1 : 0, conf: c, overconfident: !ok && c === 3, guided };
      if (inner) resolve(res); else nextBtn(fb, resolve, res);
    }
  });
}
function numStep(box, label, answer, tol, unit) {
  return new Promise(resolve => {
    box.append(html('p', null, label));
    const [wrap, inp] = numInput(unit); const b = button('OK', 'btn'); let tries = 0;
    box.append(el('div', 'row', wrap, b));
    const go = () => {
      const v = parseNum(inp.value); if (!isFinite(v)) return;
      if (Math.abs(v - answer) <= tol) { wrap.classList.add('is-ok'); inp.disabled = true; b.remove(); sfx('tick'); resolve(true); }
      else if (++tries >= 2) { wrap.classList.add('is-bad'); inp.disabled = true; b.remove(); resolve(false); }
      else { wrap.classList.add('shake'); setTimeout(() => wrap.classList.remove('shake'), 400); box.append(el('p', 'meta try', 'Проверь вычисления и попробуй ещё раз.')); }
    };
    b.addEventListener('click', go); inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    setTimeout(() => inp.focus({ preventScroll: true }), 50);
  });
}

// ——— коэффициенты ———
export function runCoef(host, spec, ctx) {
  return new Promise(resolve => {
    host.append(html('h3', 'q', spec.prompt));
    const line = el('div', 'coefline'); const inps = [];
    const part = (f, i, last) => { const i1 = el('input', 'coef'); i1.type = 'text'; i1.inputMode = 'numeric'; i1.maxLength = 2; i1.setAttribute('aria-label', 'коэффициент перед ' + f); inps.push(i1); const s = el('span', 'sp'); s.innerHTML = rich(`{${f}}`); line.append(i1, s); if (!last) line.append(el('span', 'plus', '+')); };
    spec.left.forEach((f, i) => part(f, i, i === spec.left.length - 1));
    line.append(el('span', 'arrow', spec.note ? `(${spec.note}) →` : '→'));
    spec.right.forEach((f, i) => part(f, i, i === spec.right.length - 1));
    const b = button('Проверить', 'btn primary');
    host.append(line, el('div', 'row', b));
    inps[0].focus({ preventScroll: true });
    b.addEventListener('click', () => {
      const v = inps.map(i => parseInt(i.value || '1', 10));
      const ok = v.every((x, i) => x === spec.answer[i]);
      inps.forEach((inp, i) => { inp.disabled = true; inp.classList.add(v[i] === spec.answer[i] ? 'is-ok' : 'is-bad'); if (v[i] !== spec.answer[i]) inp.value = spec.answer[i]; });
      b.remove();
      feedback(host, ok, spec, ctx);
      resolve({ correct: ok, part: ok ? 1 : 0, conf: 2 });
    });
  });
}

// ——— несколько шагов ———
export function runSteps(host, spec, ctx) {
  return new Promise(async resolve => {
    head(host, spec, ctx);
    let sum = 0;
    for (let i = 0; i < spec.parts.length; i++) {
      const p = spec.parts[i]; const box = el('div', 'part'); host.append(box);
      box.append(el('div', 'meta stepn', `Шаг ${i + 1} из ${spec.parts.length}`));
      const r = await RUN[p.type](box, p, ctx, true);
      sum += r.part;
      box.querySelectorAll('.fb details').forEach(d => d.remove());
      if (i < spec.parts.length - 1) await new Promise(res => { const b = button('Следующий шаг →', 'btn', () => { b.remove(); res(); }); box.append(b); b.focus({ preventScroll: true }); });
    }
    const part = sum / spec.parts.length, ok = part >= 0.999;
    const fb = el('div', 'fb ' + (ok ? 'ok' : 'part')); fb.append(el('b', 'mark', ok ? '✓ Всё верно!' : `Верно ${Math.round(part * 100)} %`)); host.append(fb); ctx.help?.lock();
    if (!ok && TOPIC[ctx.task]) { const d = el('details', 'rule'); d.append(el('summary', null, 'Принцип: ' + TOPIC[ctx.task].title), ...TOPIC[ctx.task].rule.map(r => html('p', null, r))); fb.append(d); }
    nextBtn(fb, resolve, { correct: ok, part, conf: 2 });
  });
}

/** задание в формате КИМ (см. gen.js) → вопрос для обычного вида */
export function classic(s) {
  if (s.open) return { ...s.guide, explain: s.guide.explain };
  const prompt = [s.text, s.text2].filter(Boolean).join(' '), sub = [s.context, s.given].filter(Boolean), base = { prompt, sub: sub.length ? sub : null, eq: s.eq, explain: s.explain, pic: s.pic };
  if (s.left) return { ...base, type: 'match', left: s.left.map((t, i) => ({ t, a: +s.answer[i] - 1 })), right: s.right };
  if (s.roles) return { ...base, type: 'match', left: s.roles.map((t, i) => ({ t, a: +s.answer[i] - 1 })), right: s.list };
  if (s.inline) return { ...base, type: 'order', items: [...s.answer].map(c => s.inline[c - 1]), shown: s.inline };
  if (s.fields) return { ...base, type: 'steps', prompt: 'Рассмотри модель атома и ответь на два вопроса.', parts: s.labels.map((l, i) => ({ type: 'number', prompt: l, answer: +s.fields[i], tol: 0, explain: i ? s.explain : '' })) };
  if (s.number) return { ...base, type: 'number', answer: +s.answer.replace(',', '.'), tol: 0, unit: s.unit };
  return { ...base, type: 'multi', fixed: true, need: s.any ? 0 : 2, options: s.list.map((t, i) => ({ t, ok: s.answer.includes(String(i + 1)) })) };
}

export const RUN = { choice: runChoice, multi: runMulti, match: runMatch, order: runOrder, number: runNumber, coef: runCoef, steps: runSteps };

// ——— карточка «Принцип» (рабочий пример перед новым заданием) ———
export function runPrinciple(host, n, again) {
  return new Promise(resolve => {
    const t = TOPIC[n]; host.replaceChildren();
    host.append(el('div', 'qhead', el('span', 'tag new', again ? 'Повтори принцип' : 'Новое задание'), el('span', 'meta', `Задание ${n} · ${t.pts} ${t.pts === 1 ? 'балл' : t.pts < 5 ? 'балла' : 'баллов'}`)));
    host.append(el('h2', 'q', t.title));
    const card = el('div', 'principle');
    const ex = el('div', 'ex'); ex.innerHTML = '<b>Пример.</b> ' + rich(t.example);
    card.append(...t.rule.map(r => html('p', null, r)), ex);
    card.append(html('p', 'tip', t.tip));
    host.append(card);
    const b = button('Понятно, попробую →', 'btn primary next', () => resolve({ learn: true }));
    host.append(el('div', 'row', b)); b.focus({ preventScroll: true });
  });
}

// цифровые клавиши 1–9 выбирают, Enter проверяет
let keyH = null;
function keys(onNum, onEnter) { unkeys(); keyH = e => { if (e.target.tagName === 'INPUT' || e.target.closest?.('.qtools') || document.querySelector('dialog[open]')) return; if (onNum && /^[1-9]$/.test(e.key)) onNum(+e.key); else if (e.key === 'Enter' && onEnter) { if (onEnter() !== false) e.preventDefault(); } }; addEventListener('keydown', keyH); }
function unkeys() { if (keyH) removeEventListener('keydown', keyH); keyH = null; }
