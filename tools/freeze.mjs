// Заморозка банка перед изменениями: старые ссылки #hw/N/… продолжают давать те же задания.
//   node tools/freeze.mjs          – скопировать текущий банк в js/editions/N и начать издание N+1
//   node tools/freeze.mjs golden   – только пересчитать контрольные суммы текущего издания (пока ссылки никому не отправлены)
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), LINKS = root + 'js/core/links.js', GOLD = root + 'tests/golden.json';
const { build } = await import('../js/data/select.js'), { THEMES } = await import('../js/data/themes.js'), { hash } = await import('../js/core/dom.js');
const src = readFileSync(LINKS, 'utf8'), ed = +src.match(/EDITION = (\d+)/)[1];
const sums = () => {
  const out = {}, add = (t, v, tasks) => { out[`${t}/${v}${tasks ? '/' + tasks : ''}`] = hash(JSON.stringify(build(t.split('+'), v, tasks).map(e => e.spec))); };
  for (const t of [...THEMES.map(t => t.id), 'full']) for (let v = 1; v <= 12; v++) add(t, v);
  for (const t of THEMES.map(t => t.id)) add(t, 1, '7-10,20x3');
  add('carbon+nitrogen', 1); add('full', 1, '21x3');
  // ссылки, уже отправленные ученику
  add('carbon', 49, '4,6,8,9,10,12,14,17,18,19,21,22'); add('carbon', 5, '4,8,9,10,12,14,17,18,19,21,22');
  return out;
};
const G = existsSync(GOLD) ? JSON.parse(readFileSync(GOLD, 'utf8')) : { current: ed, editions: {} };
if (process.argv[2] === 'golden') {
  G.current = ed; G.editions[ed] = sums(); writeFileSync(GOLD, JSON.stringify(G, null, 1)); console.log(`Контрольные суммы издания ${ed} записаны.`);
} else {
  const dir = `${root}js/editions/${ed}`;
  if (existsSync(dir)) throw Error(`${dir} уже есть, ничего не изменено`);
  const now = sums(), was = G.editions[ed] || {};
  const bad = Object.keys(was).filter(k => was[k] !== now[k]);
  if (bad.length) throw Error(`Банк уже изменён после выпуска издания ${ed} (${bad.length} подборок, например ${bad[0]}). Верните прежние файлы js/data (git stash), запустите заморозку, затем верните правки.`);
  mkdirSync(dir + '/core', { recursive: true }); cpSync(root + 'js/data', dir + '/data', { recursive: true }); cpSync(root + 'js/core/dom.js', dir + '/core/dom.js');
  writeFileSync(LINKS, src.replace(/EDITION = \d+/, `EDITION = ${ed + 1}`));
  G.editions[ed + 1] = now; G.current = ed + 1; writeFileSync(GOLD, JSON.stringify(G, null, 1));
  console.log(`Издание ${ed} сохранено в js/editions/${ed}. Теперь меняйте js/data, затем: node tools/freeze.mjs golden, node --test "tests/*.mjs".`);
}
