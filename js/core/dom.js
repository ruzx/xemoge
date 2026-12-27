export const $ = (s, r = document) => r.querySelector(s);
export function el(tag, cls, ...kids) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k instanceof Node ? k : String(k));
  return e;
}
export function button(text, cls, onclick) { const b = el('button', cls, text); b.type = 'button'; if (onclick) b.addEventListener('click', onclick); return b; }
// Случайность: обычно Math.random, а внутри withSeed(…) — воспроизводимая (одинаковые задания по одной ссылке).
let rng = Math.random;
export const rnd = () => rng();
export function hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function withSeed(seed, fn) {
  if (seed == null) return fn();
  let a = hash(seed); const old = rng;
  rng = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return fn(); } finally { rng = old; }
}
export function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const pick = a => a[Math.floor(rnd() * a.length)];
export const sample = (a, n) => shuffle(a).slice(0, n);
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Химические формулы: «H2SO4» → H₂SO₄, «SO4^2-» → SO₄²⁻, «Fe^3+» → Fe³⁺. Коэффициенты (цифры в начале) не трогаем.
const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' };
export function fm(s) {
  if (s == null) return '';
  return String(s)
    .replace(/\^([0-9]*[+-])/g, (_, c) => [...c].map(ch => SUP[ch]).join(''))
    .replace(/([A-Za-z)\]])(\d+)/g, (_, a, d) => a + [...d].map(ch => SUB[ch]).join(''));
}
/** текст, в котором формулы в {фигурных скобках}: «Реакция {H2} с {O2}» */
export const tx = s => String(s).replace(/\{([^}]+)\}/g, (_, f) => fm(f));

/** То же, но в HTML с <sub>/<sup>: «SO4^2-», степени окисления «S^+4», «Cl2^0» */
export function fh(s) {
  return String(s)
    .replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>')
    .replace(/\^([+\-−]?\d*[+\-−]?)/g, (_, c) => `<sup>${c.replace('-', '−')}</sup>`);
}
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** безопасная разметка: {формула}, [[важное слово]] → жирное подчёркнутое, как «не реагируют» в КИМ */
export const rich = s => esc(s).replace(/№ /g, '№\u00a0').replace(/\{([^}]+)\}/g, (_, f) => fh(f)).replace(/\[\[(.+?)\]\]/g, '<b class="ul">$1</b>');
