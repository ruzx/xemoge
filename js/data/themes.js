// Темы для подборок: «углерод и кремний» → все задания ОГЭ по этой теме.
// Тема-элемент: задания отбираются по меткам карточек. Тема-раздел: по номерам заданий.
export const THEMES = [
  { id: 'atom', title: 'Строение атома и периодический закон', tasks: [1, 2, 3, 6] },
  { id: 'bond', title: 'Химическая связь и степень окисления', tasks: [4, 5] },
  { id: 'classes', title: 'Оксиды, кислоты, основания, соли', tasks: [7, 8, 9, 10, 21] },
  { id: 'ions', title: 'Диссоциация и ионный обмен', tasks: [12, 13, 14, 17, 23] },
  { id: 'redox', title: 'Окислительно-восстановительные реакции', tasks: [4, 11, 15, 20] },
  { id: 'halogens', title: 'Галогены: хлор, бром, иод, фтор', el: true },
  { id: 'sulfur', title: 'Кислород и сера', el: true },
  { id: 'nitrogen', title: 'Азот и фосфор', el: true },
  { id: 'carbon', title: 'Углерод и кремний', el: true },
  { id: 'alkali', title: 'Натрий, калий, кальций, магний', el: true },
  { id: 'metals', title: 'Алюминий, железо, медь, цинк', el: true },
  { id: 'quality', title: 'Качественные реакции и эксперимент', tasks: [12, 17, 23] },
  { id: 'calc', title: 'Расчётные задачи', tasks: [18, 19, 22] },
  { id: 'life', title: 'Правила безопасности и химия в жизни', tasks: [1, 16, 18, 19] },
];
export const THEME = Object.fromEntries(THEMES.map(t => [t.id, t]));
const HAL = ['F2', 'Cl2', 'Br2', 'I2', 'HF', 'HCl', 'HBr', 'HI', 'NaCl', 'KCl', 'AgCl', 'HClO', 'HClO4', 'Cl2O7', 'NaClO', 'KClO3', 'ICl'];
const cache = {};
/** к каким темам-элементам относится вещество */
export function themesOf(f) {
  return cache[f] ||= (() => {
    const b = f.replace(/\^.*/, ''), has = re => re.test(b), t = [];
    const C = /C(?![alruos])/, S = /S(?![irn])/;
    if (has(C) || has(/Si/)) t.push('carbon');
    if (HAL.includes(b) || has(/Br|I/) || /^(Na|K|Li|Ca|Ag)F\d?$/.test(b)) t.push('halogens');
    if (['O2', 'O3', 'H2O2', 'O'].includes(b) || (has(S) && !/^(Al|Fe|Cu|Zn|Mg)/.test(b))) t.push('sulfur');
    if (has(/P/) && !has(/Pb|Pt/) || ['N2', 'N', 'HNO3', 'HNO2'].includes(b) || /^N\d?O|^NO|NH|N$|N2$/.test(b)) t.push('nitrogen');
    if (/^(Li|Na|K|Mg|Ca|Ba)(\d?|2?O2?|\(?OH\)?2?|HCO3|2?CO3|H)$/.test(b)) t.push('alkali');
    if (/^(Na\[)?\(?(Al|Fe|Cu|Zn)/.test(b)) t.push('metals');
    return t;
  })();
}
export const themesOfAll = list => [...new Set(list.flatMap(themesOf))];
