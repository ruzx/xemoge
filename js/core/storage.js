// Обёртка над localStorage (никогда не бросает ошибок) и настройки. Весь прогресс хранится в этом браузере.
const PREFIX = typeof location !== 'undefined' && /[?&]test\b/.test(location.search) ? 'xemoge-test:' : 'xemoge:';   // ?test – отдельное хранилище для проверок
export const store = {
  get(k, fb) { try { const v = localStorage.getItem(PREFIX + k); return v == null ? fb : JSON.parse(v); } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { /* память заполнена / приватный режим */ } },
  del(k) { try { localStorage.removeItem(PREFIX + k); } catch { /* */ } },
  keys() { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PREFIX)) out.push(k.slice(PREFIX.length)); } } catch { /* */ } return out; },
};
const DEFAULTS = { minutes: 15, start: 'order', theme: 'auto', name: '', hook: '', sound: true, style: 'oge' };
export const getSettings = () => ({ ...DEFAULTS, ...store.get('settings', {}) });
export const setSettings = s => store.set('settings', { ...getSettings(), ...s });
export function applyTheme() {
  const { theme: t, style } = getSettings();
  // «как на ОГЭ» — белая бумага; тёмная только если её выбрали явно
  const dark = t === 'dark' || (t === 'auto' && style === 'classic' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.style = getSettings().style === 'classic' ? 'classic' : 'oge';
}
export function exportAll() { const o = {}; for (const k of store.keys()) o[k] = store.get(k); return o; }
export function importAll(o) { for (const [k, v] of Object.entries(o || {})) store.set(k, v); }
export function resetAll() { for (const k of store.keys()) if (k !== 'settings') store.del(k); }
