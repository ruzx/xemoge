export const $ = (s, r = document) => r.querySelector(s);
export function el(tag, cls, ...kids) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k instanceof Node ? k : String(k));
  return e;
}
export function button(text, cls, onclick) { const b = el('button', cls, text); b.type = 'button'; if (onclick) b.addEventListener('click', onclick); return b; }
export function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const pick = a => a[Math.floor(Math.random() * a.length)];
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
