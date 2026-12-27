// Сколько карточек в темах и сколько вариантов идут без повторов: node tools/stats.mjs
import { ITEMS } from '../js/data/gen.js';
import { THEMES } from '../js/data/themes.js';
import { build, inTheme } from '../js/data/select.js';
console.log('Всего карточек:', ITEMS.length);
for (const t of [...THEMES, { id: 'full', title: 'Полный вариант' }]) {
  const cards = new Set(), specs = new Set(); let first = 0, same = 0, n = 0, rep = 0;
  for (let v = 1; v <= 10; v++) for (const { item, spec } of build([t.id], v)) {
    n++; const s = JSON.stringify([spec.text, spec.list, spec.left, spec.right, spec.eq, spec.text2, spec.given, spec.pic, spec.inline]);
    if (cards.has(item.id)) { rep++; first ||= v; } if (specs.has(s)) same++; cards.add(item.id); specs.add(s);
  }
  console.log(t.id.padEnd(9), 'карточек', String(ITEMS.filter(inTheme(t.id)).length).padStart(4), '| 10 вариантов:', n, 'заданий, повтор карточки', rep, ', дословный повтор', same, ', первый повтор в варианте', first || 'нет');
}
