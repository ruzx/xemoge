// Авторские данные для заданий. Формулы — в ASCII: «H2SO4», заряды через ^: «SO4^2-».

// Задание 1: элемент (e) или простое вещество (s)
export const ELEM_OR_SUBST = [
  ['Кислород входит в состав оксидов.', 'e'], ['Кислород поддерживает горение.', 's'], ['Кислород необходим для дыхания.', 's'],
  ['Железо входит в состав гемоглобина.', 'e'], ['Железо притягивается магнитом.', 's'],
  ['Азот составляет около 78 % воздуха по объёму.', 's'], ['Азот входит в состав белков.', 'e'], ['Жидкий азот используют для заморозки.', 's'],
  ['Водород — самый лёгкий газ.', 's'], ['Водород входит в состав всех кислот.', 'e'],
  ['Кальций необходим для построения костей и зубов.', 'e'], ['Кальций бурно реагирует с водой.', 's'],
  ['Медь хорошо проводит электрический ток.', 's'], ['Медь входит в состав малахита.', 'e'],
  ['Сера — жёлтое твёрдое вещество.', 's'], ['Сера входит в состав сероводорода.', 'e'],
  ['Хлор — ядовитый жёлто-зелёный газ.', 's'], ['Хлор входит в состав поваренной соли.', 'e'],
  ['Углерод входит в состав всех органических веществ.', 'e'], ['Фосфор входит в состав костей.', 'e'],
  ['Белый фосфор светится в темноте.', 's'], ['Натрий хранят под слоем керосина.', 's'], ['Натрий входит в состав питьевой соды.', 'e'],
  ['Алюминий — лёгкий серебристый металл.', 's'], ['Иод необходим для работы щитовидной железы.', 'e'],
  ['Магний горит ослепительно белым пламенем.', 's'], ['Магний входит в состав хлорофилла.', 'e'],
  ['Кремний — второй по распространённости элемент земной коры.', 'e'], ['Ртуть — жидкий при комнатной температуре металл.', 's'],
  ['Калий входит в состав калийных удобрений.', 'e'], ['Серебро обладает самой высокой электропроводностью среди металлов.', 's'],
];

// Задания 4: степени окисления (вещество/ион, элемент, степень окисления)
export const OX = {
  N: [['NH3', -3], ['N2', 0], ['N2O', 1], ['NO', 2], ['N2O3', 3], ['NO2', 4], ['HNO3', 5], ['NH4Cl', -3], ['KNO2', 3], ['Mg3N2', -3], ['NaNO3', 5], ['NH4^+', -3], ['NO3^-', 5], ['NO2^-', 3], ['N2O5', 5]],
  S: [['H2S', -2], ['S', 0], ['SO2', 4], ['Na2SO3', 4], ['H2SO4', 6], ['SO3', 6], ['FeS', -2], ['K2S', -2], ['Al2(SO4)3', 6], ['SO3^2-', 4], ['SO4^2-', 6], ['NaHSO3', 4], ['FeS2', -1]],
  Cl: [['HCl', -1], ['Cl2', 0], ['HClO', 1], ['NaClO', 1], ['KClO3', 5], ['HClO4', 7], ['Cl2O7', 7], ['ClO2', 4], ['KClO4', 7], ['ClO3^-', 5], ['ClO4^-', 7], ['HClO2', 3], ['Cl2O', 1]],
  P: [['PH3', -3], ['P', 0], ['P2O3', 3], ['H3PO4', 5], ['Ca3P2', -3], ['P2O5', 5], ['Na2HPO4', 5], ['H3PO3', 3], ['PO4^3-', 5], ['PCl3', 3], ['PCl5', 5]],
  C: [['CH4', -4], ['C', 0], ['CO', 2], ['CO2', 4], ['CaC2', -1], ['Al4C3', -4], ['Na2CO3', 4], ['CO3^2-', 4], ['HCO3^-', 4], ['CCl4', 4], ['CS2', 4]],
  Mn: [['MnO2', 4], ['KMnO4', 7], ['K2MnO4', 6], ['MnSO4', 2], ['Mn2O7', 7], ['Mn', 0], ['MnO4^-', 7], ['MnO4^2-', 6], ['MnCl2', 2], ['Mn2O3', 3]],
  Cr: [['Cr2O3', 3], ['CrO3', 6], ['K2Cr2O7', 6], ['K2CrO4', 6], ['CrCl2', 2], ['Cr(OH)3', 3], ['Cr2O7^2-', 6], ['CrO4^2-', 6], ['Cr', 0], ['CrO', 2]],
  Fe: [['FeO', 2], ['Fe2O3', 3], ['FeCl3', 3], ['FeSO4', 2], ['K2FeO4', 6], ['Fe', 0], ['Fe(OH)2', 2], ['Fe(OH)3', 3], ['Fe2(SO4)3', 3]],
};

// Задание 5: вид связи и тип решётки. i ионная, p ковалентная полярная, n ковалентная неполярная, m металлическая
// решётки: I ионная, A атомная, M молекулярная, Me металлическая
export const BONDS = [
  ['NaCl', 'i', 'I'], ['KF', 'i', 'I'], ['CaO', 'i', 'I'], ['MgCl2', 'i', 'I'], ['Na2O', 'i', 'I'], ['K2S', 'i', 'I'], ['BaCl2', 'i', 'I'], ['LiF', 'i', 'I'], ['CaF2', 'i', 'I'], ['NaF', 'i', 'I'], ['KBr', 'i', 'I'], ['CaCl2', 'i', 'I'], ['NH4Cl', 'i', 'I'], ['KI', 'i', 'I'], ['MgO', 'i', 'I'],
  ['HCl', 'p', 'M'], ['H2O', 'p', 'M'], ['NH3', 'p', 'M'], ['CO2', 'p', 'M'], ['CH4', 'p', 'M'], ['SO2', 'p', 'M'], ['HF', 'p', 'M'], ['H2S', 'p', 'M'], ['PCl3', 'p', 'M'], ['CCl4', 'p', 'M'], ['NO', 'p', 'M'], ['SiO2', 'p', 'A'], ['HBr', 'p', 'M'], ['SO3', 'p', 'M'], ['OF2', 'p', 'M'],
  ['H2', 'n', 'M'], ['O2', 'n', 'M'], ['N2', 'n', 'M'], ['Cl2', 'n', 'M'], ['F2', 'n', 'M'], ['Br2', 'n', 'M'], ['I2', 'n', 'M'], ['O3', 'n', 'M'], ['P4', 'n', 'M'], ['C (алмаз)', 'n', 'A'], ['Si', 'n', 'A'],
  ['Na', 'm', 'Me'], ['Fe', 'm', 'Me'], ['Cu', 'm', 'Me'], ['Al', 'm', 'Me'], ['Mg', 'm', 'Me'], ['Ca', 'm', 'Me'], ['K', 'm', 'Me'], ['Zn', 'm', 'Me'], ['Ag', 'm', 'Me'],
];
export const BOND_NAME = { i: 'ионная', p: 'ковалентная полярная', n: 'ковалентная неполярная', m: 'металлическая' };
export const LATTICE_NAME = { I: 'ионная', A: 'атомная', M: 'молекулярная', Me: 'металлическая' };

// Задание 7: классы. Ключ → название (в единственном числе) и примеры
export const CLASSES = {
  acidOx: ['кислотный оксид', ['CO2', 'SO2', 'SO3', 'P2O5', 'N2O5', 'SiO2', 'Mn2O7', 'CrO3', 'N2O3', 'Cl2O7']],
  basicOx: ['основный оксид', ['Na2O', 'K2O', 'CaO', 'BaO', 'MgO', 'CuO', 'FeO', 'Li2O']],
  amphOx: ['амфотерный оксид', ['ZnO', 'Al2O3', 'BeO', 'Fe2O3', 'Cr2O3']],
  nsOx: ['несолеобразующий оксид', ['CO', 'NO', 'N2O']],
  acid: ['кислота', ['HCl', 'HNO3', 'H2SO4', 'H3PO4', 'H2S', 'H2SiO3', 'HNO2', 'H2SO3', 'HBr', 'HF']],
  alkali: ['щёлочь', ['NaOH', 'KOH', 'Ba(OH)2', 'LiOH']],
  insBase: ['нерастворимое основание', ['Cu(OH)2', 'Fe(OH)2', 'Mg(OH)2']],
  amphHyd: ['амфотерный гидроксид', ['Al(OH)3', 'Zn(OH)2', 'Be(OH)2', 'Fe(OH)3', 'Cr(OH)3']],
  salt: ['средняя соль', ['NaCl', 'K2SO4', 'CaCO3', 'Na3PO4', 'Ba(NO3)2', 'FeCl3', 'CuSO4', 'Na2SiO3', 'KNO3', 'NH4Cl']],
  acidSalt: ['кислая соль', ['NaHCO3', 'KHSO4', 'NaH2PO4', 'Ca(HCO3)2', 'Na2HPO4', 'NH4HCO3', 'KHS']],
  basicSalt: ['основная соль', ['CuOHCl', 'MgOHCl', 'AlOHCl2', '(CuOH)2CO3', 'Al(OH)2Cl']],
};

// Задание 11: реакции и их признаки. t: c соединения, d разложения, s замещения, x обмена; r ОВР (true/false);
// rev обратимая, cat каталитическая, exo/endo (если однозначно)
export const REACTIONS = [
  ['2SO2 + O2 ⇄ 2SO3 (кат. V2O5)', { t: 'c', r: true, rev: true, cat: true, heat: 'exo' }],
  ['N2 + 3H2 ⇄ 2NH3 (кат. Fe)', { t: 'c', r: true, rev: true, cat: true, heat: 'exo' }],
  ['CaCO3 → CaO + CO2 (t)', { t: 'd', r: false, heat: 'endo', cat: false }],
  ['Zn + 2HCl → ZnCl2 + H2↑', { t: 's', r: true, rev: false, cat: false }],
  ['NaOH + HCl → NaCl + H2O', { t: 'x', r: false, rev: false, cat: false, heat: 'exo' }],
  ['2H2O2 → 2H2O + O2↑ (кат. MnO2)', { t: 'd', r: true, rev: false, cat: true }],
  ['2KMnO4 → K2MnO4 + MnO2 + O2↑ (t)', { t: 'd', r: true, rev: false, cat: false, heat: 'endo' }],
  ['Fe + CuSO4 → FeSO4 + Cu', { t: 's', r: true, rev: false, cat: false }],
  ['BaCl2 + Na2SO4 → BaSO4↓ + 2NaCl', { t: 'x', r: false, rev: false, cat: false }],
  ['CaO + H2O → Ca(OH)2', { t: 'c', r: false, rev: false, cat: false, heat: 'exo' }],
  ['2KClO3 → 2KCl + 3O2↑ (кат. MnO2, t)', { t: 'd', r: true, rev: false, cat: true }],
  ['Cu(OH)2 → CuO + H2O (t)', { t: 'd', r: false, rev: false, cat: false, heat: 'endo' }],
  ['4P + 5O2 → 2P2O5', { t: 'c', r: true, rev: false, cat: false, heat: 'exo' }],
  ['CuO + H2 → Cu + H2O (t)', { t: 's', r: true, rev: false, cat: false }],
  ['H2 + I2 ⇄ 2HI', { t: 'c', r: true, rev: true, cat: false }],
  ['CH4 + 2O2 → CO2 + 2H2O', { r: true, rev: false, cat: false, heat: 'exo' }],
  ['2Na + 2H2O → 2NaOH + H2↑', { t: 's', r: true, rev: false, cat: false, heat: 'exo' }],
  ['Na2CO3 + 2HCl → 2NaCl + CO2↑ + H2O', { t: 'x', r: false, rev: false, cat: false }],
];
export const RTYPE = { c: 'реакция соединения', d: 'реакция разложения', s: 'реакция замещения', x: 'реакция обмена' };

// Задание 13: электролиты. ions — число моль ионов при диссоциации 1 моль; kind: s сильный, w слабый, n неэлектролит
export const ELECTROLYTES = [
  ['NaCl', 2, 's'], ['K2SO4', 3, 's'], ['CaCl2', 3, 's'], ['Al2(SO4)3', 5, 's'], ['AlCl3', 4, 's'], ['Na3PO4', 4, 's'], ['Ba(NO3)2', 3, 's'],
  ['FeCl3', 4, 's'], ['KNO3', 2, 's'], ['Na2CO3', 3, 's'], ['MgCl2', 3, 's'], ['NaOH', 2, 's'], ['Ba(OH)2', 3, 's'], ['HCl', 2, 's'], ['HNO3', 2, 's'],
  ['Fe2(SO4)3', 5, 's'], ['K3PO4', 4, 's'], ['(NH4)2SO4', 3, 's'], ['Na2S', 3, 's'], ['CuSO4', 2, 's'], ['ZnCl2', 3, 's'], ['Fe(NO3)3', 4, 's'], ['KOH', 2, 's'], ['LiBr', 2, 's'],
  ['H2S', 0, 'w'], ['H2CO3', 0, 'w'], ['CH3COOH', 0, 'w'], ['HNO2', 0, 'w'], ['HF', 0, 'w'], ['H2SO3', 0, 'w'],
  ['C12H22O11 (сахароза)', 0, 'n'], ['C2H5OH (спирт)', 0, 'n'], ['C6H12O6 (глюкоза)', 0, 'n'], ['O2', 0, 'n'], ['CH4', 0, 'n'],
];

// Задание 14: пары реагентов → сокращённое ионное уравнение (одинаковый ключ — одинаковое уравнение)
export const IONIC = [
  ['BaCl2 + Na2SO4', 'Ba^2+ + SO4^2- → BaSO4↓'], ['Ba(NO3)2 + K2SO4', 'Ba^2+ + SO4^2- → BaSO4↓'], ['BaCl2 + H2SO4', 'Ba^2+ + SO4^2- → BaSO4↓'],
  ['AgNO3 + NaCl', 'Ag^+ + Cl^- → AgCl↓'], ['AgNO3 + HCl', 'Ag^+ + Cl^- → AgCl↓'], ['AgNO3 + KBr', 'Ag^+ + Br^- → AgBr↓'],
  ['NaOH + HCl', 'H^+ + OH^- → H2O'], ['KOH + HNO3', 'H^+ + OH^- → H2O'], ['LiOH + H2SO4', 'H^+ + OH^- → H2O'], ['Ba(OH)2 + HCl', 'H^+ + OH^- → H2O'],
  ['Na2CO3 + HCl', 'CO3^2- + 2H^+ → CO2↑ + H2O'], ['K2CO3 + HNO3', 'CO3^2- + 2H^+ → CO2↑ + H2O'], ['Na2CO3 + H2SO4', 'CO3^2- + 2H^+ → CO2↑ + H2O'],
  ['CuSO4 + NaOH', 'Cu^2+ + 2OH^- → Cu(OH)2↓'], ['CuCl2 + KOH', 'Cu^2+ + 2OH^- → Cu(OH)2↓'],
  ['FeCl3 + KOH', 'Fe^3+ + 3OH^- → Fe(OH)3↓'], ['Fe(NO3)3 + NaOH', 'Fe^3+ + 3OH^- → Fe(OH)3↓'],
  ['NH4Cl + NaOH (t)', 'NH4^+ + OH^- → NH3↑ + H2O'], ['Na2S + HCl', 'S^2- + 2H^+ → H2S↑'],
  ['CaCl2 + Na2CO3', 'Ca^2+ + CO3^2- → CaCO3↓'], ['Na3PO4 + AgNO3', '3Ag^+ + PO4^3- → Ag3PO4↓'],
  ['Cu(OH)2 + HCl', 'Cu(OH)2 + 2H^+ → Cu^2+ + 2H2O'], ['Na2SiO3 + HCl', 'SiO3^2- + 2H^+ → H2SiO3↓'],
  ['FeSO4 + NaOH', 'Fe^2+ + 2OH^- → Fe(OH)2↓'], ['MgCl2 + KOH', 'Mg^2+ + 2OH^- → Mg(OH)2↓'],
  ['CaCO3 + HNO3', 'CaCO3 + 2H^+ → Ca^2+ + CO2↑ + H2O'], ['Ba(OH)2 + H2SO4', 'Ba^2+ + 2OH^- + 2H^+ + SO4^2- → BaSO4↓ + 2H2O'],
];

// Задания 8 и 10: с чем вещество реагирует (y) и с чем точно нет (n) — школьный уровень, растворы, обычные условия или нагревание
export const REACTS = {
  'HCl': { y: ['Zn', 'Fe', 'Mg', 'CuO', 'CaO', 'NaOH', 'AgNO3', 'Na2CO3', 'Cu(OH)2', 'Al(OH)3', 'Al2O3', 'ZnO', 'Fe2O3', 'Al', 'CaCO3'], n: ['Cu', 'Ag', 'CO2', 'SO2', 'H2SO4', 'BaCl2', 'NaCl', 'SiO2', 'K2SO4', 'NaNO3', 'P2O5', 'Hg', 'SO3'], cls: 'кислота' },
  'H2SO4': { y: ['Zn', 'Fe', 'Mg', 'CuO', 'CaO', 'NaOH', 'BaCl2', 'Na2CO3', 'Cu(OH)2', 'Al2O3', 'ZnO', 'Ba(NO3)2', 'Fe2O3', 'Al', 'KOH'], n: ['Cu', 'Ag', 'CO2', 'SO2', 'HCl', 'NaCl', 'SiO2', 'KNO3', 'Hg', 'P2O5', 'SO3'], cls: 'разб. кислота' },
  'NaOH': { y: ['HCl', 'H2SO4', 'CO2', 'SO2', 'SO3', 'CuSO4', 'FeCl3', 'Al(OH)3', 'Al2O3', 'ZnO', 'Zn(OH)2', 'P2O5', 'NH4Cl', 'Al', 'Zn', 'HNO3', 'MgCl2'], n: ['CaO', 'Na2O', 'KOH', 'BaO', 'NaCl', 'KNO3', 'Cu', 'Fe', 'Mg', 'CuO', 'Na2SO4', 'O2', 'MgO', 'K2SO4'], cls: 'щёлочь' },
  'CuSO4': { y: ['NaOH', 'KOH', 'Fe', 'Zn', 'BaCl2', 'Mg', 'Na2S', 'Ba(NO3)2', 'Ba(OH)2'], n: ['Cu', 'Ag', 'HCl', 'NaCl', 'KNO3', 'CO2', 'Hg', 'HNO3', 'MgCl2'], cls: 'соль' },
  'CO2': { y: ['NaOH', 'KOH', 'CaO', 'Ca(OH)2', 'Ba(OH)2', 'Na2O', 'Mg', 'C', 'H2O', 'BaO'], n: ['HCl', 'H2SO4', 'SO2', 'O2', 'NaCl', 'Cu', 'SiO2', 'P2O5', 'N2', 'HNO3', 'SO3'], cls: 'кислотный оксид' },
  'SO2': { y: ['NaOH', 'KOH', 'CaO', 'H2O', 'O2', 'Na2O', 'Ba(OH)2', 'H2S'], n: ['HCl', 'H2SO4', 'CO2', 'Cu', 'NaCl', 'P2O5', 'HNO3', 'SiO2'], cls: 'кислотный оксид' },
  'CaO': { y: ['H2O', 'HCl', 'H2SO4', 'CO2', 'SO2', 'SO3', 'P2O5', 'SiO2', 'HNO3'], n: ['NaOH', 'KOH', 'Na2O', 'MgO', 'CuO', 'O2', 'NaCl', 'Cu', 'Fe', 'Ba(OH)2'], cls: 'основный оксид' },
  'CuO': { y: ['HCl', 'H2SO4', 'HNO3', 'H2', 'C', 'CO', 'SO3'], n: ['H2O', 'NaOH', 'KOH', 'CaO', 'O2', 'NaCl', 'Cu', 'CO2', 'Na2O', 'Ba(OH)2'], cls: 'основный оксид' },
  'Al2O3': { y: ['HCl', 'H2SO4', 'NaOH', 'KOH', 'HNO3'], n: ['H2O', 'O2', 'NaCl', 'Cu', 'N2', 'KNO3'], cls: 'амфотерный оксид' },
  'ZnO': { y: ['HCl', 'H2SO4', 'NaOH', 'KOH', 'HNO3'], n: ['H2O', 'O2', 'NaCl', 'Cu', 'N2', 'KNO3'], cls: 'амфотерный оксид' },
  'Zn': { y: ['HCl', 'H2SO4', 'CuSO4', 'O2', 'Cl2', 'S', 'NaOH', 'AgNO3', 'FeSO4', 'KOH'], n: ['MgCl2', 'NaCl', 'Na2SO4', 'Al2O3', 'MgO', 'H2', 'CaCl2', 'KNO3'], cls: 'металл' },
  'Fe': { y: ['HCl', 'H2SO4', 'CuSO4', 'O2', 'Cl2', 'S', 'AgNO3'], n: ['ZnCl2', 'MgSO4', 'NaOH', 'KOH', 'NaCl', 'Al2O3', 'CaO', 'MgO', 'KNO3'], cls: 'металл' },
  'Cu': { y: ['O2', 'Cl2', 'AgNO3', 'HNO3', 'S'], n: ['HCl', 'FeSO4', 'ZnCl2', 'NaOH', 'H2O', 'MgSO4', 'KOH', 'NaCl', 'Al2O3'], cls: 'малоактивный металл' },
  'Mg': { y: ['HCl', 'H2SO4', 'O2', 'CO2', 'N2', 'CuSO4', 'Cl2', 'S'], n: ['NaOH', 'KOH', 'NaCl', 'CaCl2', 'K2SO4', 'BaO'], cls: 'металл' },
  'Na2CO3': { y: ['HCl', 'H2SO4', 'HNO3', 'BaCl2', 'CaCl2', 'Ca(OH)2', 'Ba(OH)2'], n: ['NaOH', 'KOH', 'KCl', 'NaNO3', 'Cu', 'CuO', 'O2', 'K2SO4'], cls: 'соль' },
  'BaCl2': { y: ['H2SO4', 'Na2SO4', 'K2SO4', 'AgNO3', 'Na2CO3', 'K3PO4', 'CuSO4'], n: ['HCl', 'NaOH', 'NaCl', 'KNO3', 'Cu', 'CO2', 'HNO3', 'Mg(NO3)2'], cls: 'соль' },
  'AgNO3': { y: ['NaCl', 'HCl', 'KBr', 'KI', 'BaCl2', 'Cu', 'Zn', 'Fe', 'K3PO4'], n: ['NaNO3', 'HNO3', 'KNO3', 'Ag', 'Au', 'Ba(NO3)2'], cls: 'соль' },
  'H2O': { y: ['Na', 'K', 'Ca', 'CaO', 'Na2O', 'BaO', 'SO3', 'P2O5', 'CO2', 'SO2', 'Li'], n: ['Cu', 'Ag', 'CuO', 'SiO2', 'Fe2O3', 'Al2O3', 'Au', 'ZnO'], cls: 'вода' },
  'O2': { y: ['H2', 'Mg', 'Fe', 'Cu', 'S', 'P', 'C', 'CH4', 'H2S', 'NO', 'Zn', 'Na', 'Ca'], n: ['Au', 'Pt', 'CO2', 'SO3', 'H2O', 'P2O5', 'MgO', 'CaO', 'Al2O3'], cls: 'неметалл' },
  'Cl2': { y: ['H2', 'Na', 'Fe', 'Cu', 'KBr', 'KI', 'NaOH', 'Mg', 'P'], n: ['O2', 'N2', 'KF', 'NaCl', 'HCl', 'CO2'], cls: 'неметалл' },
  'S': { y: ['O2', 'Fe', 'Zn', 'H2', 'Cu', 'Al', 'Na', 'Mg', 'Hg'], n: ['H2O', 'HCl', 'N2', 'CO2', 'NaCl', 'KCl'], cls: 'неметалл' },
  'H2': { y: ['O2', 'Cl2', 'CuO', 'S', 'N2'], n: ['H2O', 'NaCl', 'HCl', 'CaCO3', 'NaOH', 'KCl'], cls: 'неметалл' },
};

// Задание 9: простое вещество + реагент → продукт (в группе продукты разные)
export const SIMPLE_RX = [
  ['Fe', [['Fe + Cl2', 'FeCl3'], ['Fe + HCl', 'FeCl2 + H2'], ['Fe + S', 'FeS'], ['Fe + O2', 'Fe3O4'], ['Fe + CuSO4', 'FeSO4 + Cu']], ['Fe2O3 + H2', 'FeCl2']],
  ['S', [['S + O2', 'SO2'], ['S + H2', 'H2S'], ['S + Fe', 'FeS'], ['S + Na', 'Na2S']], ['SO3', 'Fe2S3']],
  ['Na', [['Na + O2', 'Na2O2'], ['Na + H2O', 'NaOH + H2'], ['Na + Cl2', 'NaCl'], ['Na + S', 'Na2S'], ['Na + H2', 'NaH']], ['Na2O + H2', 'NaOH']],
  ['Cu', [['Cu + O2', 'CuO'], ['Cu + Cl2', 'CuCl2'], ['Cu + AgNO3', 'Cu(NO3)2 + Ag'], ['Cu + H2SO4 (конц.)', 'CuSO4 + SO2 + H2O'], ['Cu + HNO3 (конц.)', 'Cu(NO3)2 + NO2 + H2O']], ['CuSO4 + H2', 'CuO + H2O']],
  ['N2', [['N2 + H2', 'NH3'], ['N2 + O2', 'NO'], ['N2 + Li', 'Li3N'], ['N2 + Mg', 'Mg3N2']], ['NO2', 'HNO3']],
  ['Mg', [['Mg + O2', 'MgO'], ['Mg + CO2', 'MgO + C'], ['Mg + N2', 'Mg3N2'], ['Mg + HCl', 'MgCl2 + H2'], ['Mg + S', 'MgS']], ['MgCO3', 'Mg(OH)2']],
  ['P', [['P + O2 (изб.)', 'P2O5'], ['P + O2 (недост.)', 'P2O3'], ['P + Cl2 (изб.)', 'PCl5'], ['P + Ca', 'Ca3P2']], ['H3PO4', 'PH3 + O2']],
  ['Cl2', [['Cl2 + H2', 'HCl'], ['Cl2 + Fe', 'FeCl3'], ['Cl2 + KBr', 'KCl + Br2'], ['Cl2 + NaOH (хол.)', 'NaCl + NaClO + H2O'], ['Cl2 + Cu', 'CuCl2']], ['FeCl2', 'HClO4']],
  ['Al', [['Al + O2', 'Al2O3'], ['Al + HCl', 'AlCl3 + H2'], ['Al + S', 'Al2S3'], ['Al + Fe2O3', 'Al2O3 + Fe'], ['Al + Cl2', 'AlCl3']], ['Al(OH)3', 'AlH3']],
  ['Ca', [['Ca + H2O', 'Ca(OH)2 + H2'], ['Ca + O2', 'CaO'], ['Ca + Cl2', 'CaCl2'], ['Ca + HCl', 'CaCl2 + H2']], ['CaCO3', 'CaO + H2']],
];

// Задание 12: [вещество A, вещество B, реактивы, которые их различают, реактивы, которые НЕ различают]
export const DISTINGUISH = [
  ['Na2SO4', 'NaCl', ['BaCl2', 'Ba(NO3)2'], ['HCl', 'NaOH', 'KNO3', 'фенолфталеин']],
  ['NaCl', 'NaNO3', ['AgNO3'], ['HCl', 'NaOH', 'KNO3', 'фенолфталеин', 'H2SO4']],
  ['Na2CO3', 'Na2SO4', ['HCl', 'HNO3'], ['BaCl2', 'NaOH', 'KCl', 'KNO3']],
  ['HCl', 'HNO3', ['AgNO3'], ['NaOH', 'лакмус', 'Na2CO3', 'Zn', 'метилоранж']],
  ['NaOH', 'NaCl', ['фенолфталеин', 'CuSO4', 'лакмус'], ['KNO3', 'Na2SO4', 'HNO3']],
  ['NH4Cl', 'KCl', ['NaOH'], ['AgNO3', 'HCl', 'NaNO3', 'H2SO4']],
  ['FeCl2', 'FeCl3', ['NaOH', 'KOH'], ['AgNO3', 'HCl', 'Na2SO4', 'HNO3']],
  ['CuSO4', 'ZnSO4', ['NaOH', 'Fe'], ['BaCl2', 'HCl', 'Ba(NO3)2', 'KNO3']],
  ['AlCl3', 'MgCl2', ['NaOH (избыток)'], ['AgNO3', 'HCl', 'H2SO4', 'KNO3']],
  ['H2SO4', 'HCl', ['BaCl2', 'Ba(NO3)2'], ['NaOH', 'Zn', 'лакмус', 'метилоранж', 'Na2CO3']],
  ['K2CO3', 'KNO3', ['HCl', 'BaCl2', 'H2SO4'], ['NaOH', 'KCl', 'NaNO3']],
  ['Na2S', 'Na2SO4', ['HCl', 'CuSO4'], ['NaOH', 'KNO3', 'KCl']],
  ['KOH', 'Ba(OH)2', ['Na2SO4', 'H2SO4', 'K2CO3'], ['фенолфталеин', 'лакмус', 'HCl', 'KNO3']],
  ['NaCl', 'Na2CO3', ['HCl', 'CaCl2', 'BaCl2'], ['NaOH', 'KNO3', 'NaNO3']],
];

// Задание 15/20: ОВР. eq — коэффициенты и вещества, red/ox — восстановитель/окислитель (формула, элемент, с.о. было → стало)
export const REDOX = [
  { eq: [[1, 'Cu'], [4, 'HNO3']], pr: [[1, 'Cu(NO3)2'], [2, 'NO2'], [2, 'H2O']], note: 'конц.', red: ['Cu', 'Cu', 0, 2], ox: ['HNO3', 'N', 5, 4] },
  { eq: [[3, 'Cu'], [8, 'HNO3']], pr: [[3, 'Cu(NO3)2'], [2, 'NO'], [4, 'H2O']], note: 'разб.', red: ['Cu', 'Cu', 0, 2], ox: ['HNO3', 'N', 5, 2] },
  { eq: [[1, 'MnO2'], [4, 'HCl']], pr: [[1, 'MnCl2'], [1, 'Cl2'], [2, 'H2O']], red: ['HCl', 'Cl', -1, 0], ox: ['MnO2', 'Mn', 4, 2] },
  { eq: [[4, 'NH3'], [5, 'O2']], pr: [[4, 'NO'], [6, 'H2O']], note: 'кат.', red: ['NH3', 'N', -3, 2], ox: ['O2', 'O', 0, -2] },
  { eq: [[2, 'H2S'], [3, 'O2']], pr: [[2, 'SO2'], [2, 'H2O']], red: ['H2S', 'S', -2, 4], ox: ['O2', 'O', 0, -2] },
  { eq: [[1, 'C'], [2, 'H2SO4']], pr: [[1, 'CO2'], [2, 'SO2'], [2, 'H2O']], note: 'конц.', red: ['C', 'C', 0, 4], ox: ['H2SO4', 'S', 6, 4] },
  { eq: [[1, 'Cu'], [2, 'H2SO4']], pr: [[1, 'CuSO4'], [1, 'SO2'], [2, 'H2O']], note: 'конц.', red: ['Cu', 'Cu', 0, 2], ox: ['H2SO4', 'S', 6, 4] },
  { eq: [[3, 'CuO'], [2, 'NH3']], pr: [[3, 'Cu'], [1, 'N2'], [3, 'H2O']], red: ['NH3', 'N', -3, 0], ox: ['CuO', 'Cu', 2, 0] },
  { eq: [[1, 'Fe2O3'], [3, 'CO']], pr: [[2, 'Fe'], [3, 'CO2']], red: ['CO', 'C', 2, 4], ox: ['Fe2O3', 'Fe', 3, 0] },
  { eq: [[2, 'KMnO4'], [16, 'HCl']], pr: [[2, 'KCl'], [2, 'MnCl2'], [5, 'Cl2'], [8, 'H2O']], red: ['HCl', 'Cl', -1, 0], ox: ['KMnO4', 'Mn', 7, 2] },
  { eq: [[4, 'Zn'], [10, 'HNO3']], pr: [[4, 'Zn(NO3)2'], [1, 'NH4NO3'], [3, 'H2O']], note: 'очень разб.', red: ['Zn', 'Zn', 0, 2], ox: ['HNO3', 'N', 5, -3] },
  { eq: [[1, 'P'], [5, 'HNO3']], pr: [[1, 'H3PO4'], [5, 'NO2'], [1, 'H2O']], note: 'конц.', red: ['P', 'P', 0, 5], ox: ['HNO3', 'N', 5, 4] },
  { eq: [[1, 'S'], [2, 'HNO3']], pr: [[1, 'H2SO4'], [2, 'NO']], red: ['S', 'S', 0, 6], ox: ['HNO3', 'N', 5, 2] },
  { eq: [[2, 'SO2'], [1, 'O2']], pr: [[2, 'SO3']], note: 'кат.', red: ['SO2', 'S', 4, 6], ox: ['O2', 'O', 0, -2] },
  { eq: [[2, 'Al'], [3, 'Cl2']], pr: [[2, 'AlCl3']], red: ['Al', 'Al', 0, 3], ox: ['Cl2', 'Cl', 0, -1] },
  { eq: [[1, 'CuO'], [1, 'H2']], pr: [[1, 'Cu'], [1, 'H2O']], red: ['H2', 'H', 0, 1], ox: ['CuO', 'Cu', 2, 0] },
  { eq: [[1, 'Zn'], [2, 'HCl']], pr: [[1, 'ZnCl2'], [1, 'H2']], red: ['Zn', 'Zn', 0, 2], ox: ['HCl', 'H', 1, 0] },
  { eq: [[1, 'Cl2'], [2, 'KI']], pr: [[2, 'KCl'], [1, 'I2']], red: ['KI', 'I', -1, 0], ox: ['Cl2', 'Cl', 0, -1] },
  { eq: [[2, 'Mg'], [1, 'CO2']], pr: [[2, 'MgO'], [1, 'C']], red: ['Mg', 'Mg', 0, 2], ox: ['CO2', 'C', 4, 0] },
  { eq: [[1, 'Fe'], [1, 'CuSO4']], pr: [[1, 'FeSO4'], [1, 'Cu']], red: ['Fe', 'Fe', 0, 2], ox: ['CuSO4', 'Cu', 2, 0] },
  { eq: [[2, 'H2S'], [1, 'SO2']], pr: [[3, 'S'], [2, 'H2O']], red: ['H2S', 'S', -2, 0], ox: ['SO2', 'S', 4, 0] },
];

// Задание 16 и 19: суждения [текст, верно?, задание]
export const STATEMENTS = [
  ['Нагревая пробирку с жидкостью, её отверстие направляют в сторону от себя и соседей.', true, 16],
  ['При разбавлении концентрированной серной кислоты кислоту вливают в воду тонкой струйкой.', true, 16],
  ['При разбавлении концентрированной серной кислоты воду вливают в кислоту.', false, 16],
  ['Запах вещества определяют, направляя пары к себе движением ладони.', true, 16],
  ['Чтобы определить запах газа, нужно наклониться над сосудом и глубоко вдохнуть.', false, 16],
  ['Неядовитые вещества в лаборатории можно пробовать на вкус.', false, 16],
  ['Опыты с хлором и другими ядовитыми газами проводят в вытяжном шкафу.', true, 16],
  ['Горящий на столе спирт тушат, накрыв пламя песком или плотной тканью.', true, 16],
  ['Разлитый горящий бензин тушат водой.', false, 16],
  ['Спиртовку можно зажечь от другой горящей спиртовки.', false, 16],
  ['Спиртовку гасят, накрывая пламя колпачком.', true, 16],
  ['Перед поджиганием водород проверяют на чистоту.', true, 16],
  ['Кислоту, попавшую на кожу, смывают большим количеством воды, затем раствором питьевой соды.', true, 16],
  ['Щёлочь, попавшую на кожу, нейтрализуют концентрированной кислотой.', false, 16],
  ['Натрий и калий хранят под слоем керосина.', true, 16],
  ['Кусочек натрия можно брать руками, если он маленький.', false, 16],
  ['Неиспользованный реактив можно высыпать обратно в склянку.', false, 16],
  ['Пробирку перед нагреванием сначала прогревают целиком.', true, 16],
  ['Работать с концентрированными кислотами и щелочами нужно в защитных очках и перчатках.', true, 16],
  ['Нагревать жидкость в пробирке можно сразу у дна, не прогревая пробирку.', false, 16],
  ['Порошкообразные вещества набирают в пробирку руками.', false, 16],
  ['Гидрокарбонат натрия (питьевую соду) используют как разрыхлитель теста.', true, 19],
  ['Угарный газ ядовит: он связывает гемоглобин крови.', true, 19],
  ['Углекислый газ поддерживает горение.', false, 19],
  ['Азот используют для получения аммиака.', true, 19],
  ['Озоновый слой защищает Землю от ультрафиолетового излучения.', true, 19],
  ['Метан тяжелее воздуха и скапливается у пола.', false, 19],
  ['Природный газ состоит в основном из метана.', true, 19],
  ['Алюминиевую посуду хорошо мыть щелочными средствами.', false, 19],
  ['Гашёную известь Ca(OH)2 используют в строительстве.', true, 19],
  ['Активированный уголь используют как адсорбент.', true, 19],
  ['Кислотные дожди вызывают выбросы оксидов серы и азота.', true, 19],
  ['Кислотные дожди вызывают выбросы благородных газов.', false, 19],
  ['Во влажном воздухе железо ржавеет быстрее, чем в сухом.', true, 19],
  ['Цинковое покрытие защищает железо от коррозии.', true, 19],
  ['Сплавы всегда мягче чистых металлов.', false, 19],
  ['Бронза — сплав меди с оловом.', true, 19],
  ['Сталь и чугун — сплавы железа с углеродом.', true, 19],
  ['Мел, мрамор и известняк состоят в основном из карбоната кальция.', true, 19],
  ['Поваренная соль хорошо растворяется в бензине.', false, 19],
  ['Хлорид натрия используют для консервирования продуктов.', true, 19],
  ['Раствор пероксида водорода (3 %) используют для обработки ран.', true, 19],
  ['Медный купорос CuSO4·5H2O используют для борьбы с болезнями растений.', true, 19],
  ['Аммиачная селитра NH4NO3 — фосфорное удобрение.', false, 19],
  ['Суперфосфат — фосфорное удобрение.', true, 19],
  ['Ртуть из разбитого градусника можно выбросить в мусорное ведро.', false, 19],
  ['Углекислый газ используют для газирования напитков.', true, 19],
  ['Чистое золото очень твёрдое, поэтому украшения делают из чистого золота.', false, 19],
  ['Чем выше концентрация углекислого газа в атмосфере, тем сильнее парниковый эффект.', true, 19],
];

// Задание 17: пары → признак
export const SIGNS = {
  gas: 'выделение газа без запаха', gasSmell: 'выделение газа с запахом тухлых яиц', gasNH3: 'выделение газа с резким запахом',
  white: 'выпадение белого осадка', yellow: 'выпадение жёлтого осадка', blue: 'выпадение голубого осадка', brown: 'выпадение бурого осадка',
  green: 'выпадение серо-зелёного осадка', black: 'выпадение чёрного осадка', dissolve: 'растворение осадка',
  none: 'видимых признаков реакции нет', crimson: 'появление малиновой окраски', red: 'покраснение индикатора', copper: 'появление красного налёта меди',
};
export const SIGN_RX = [
  ['Na2CO3 + HCl', 'gas'], ['Na2S + HCl', 'gasSmell'], ['NH4Cl + NaOH (t)', 'gasNH3'], ['BaCl2 + H2SO4', 'white'], ['AgNO3 + NaCl', 'white'],
  ['AgNO3 + KI', 'yellow'], ['Na3PO4 + AgNO3', 'yellow'], ['CuSO4 + NaOH', 'blue'], ['CuCl2 + KOH', 'blue'], ['FeCl3 + NaOH', 'brown'], ['Fe2(SO4)3 + KOH', 'brown'],
  ['FeSO4 + NaOH', 'green'], ['CuSO4 + Na2S', 'black'], ['Cu(OH)2 + HCl', 'dissolve'], ['Al(OH)3 + NaOH', 'dissolve'], ['NaOH + HCl', 'none'], ['KOH + HNO3', 'none'],
  ['NaOH + фенолфталеин', 'crimson'], ['HCl + метилоранж', 'red'], ['HNO3 + лакмус', 'red'], ['CaCO3 + HCl', 'gas'], ['Zn + HCl', 'gas'], ['Fe + CuSO4', 'copper'], ['CaCl2 + Na2CO3', 'white'],
];

// Задание 21: цепочки. Каждый шаг: [реагент (верный), [неверные реагенты], уравнение]
export const CHAINS = [
  { s: ['Cu', 'CuO', 'CuCl2', 'Cu(OH)2'], steps: [['O2', ['H2O', 'HCl', 'NaOH'], '2Cu + O2 → 2CuO'], ['HCl', ['NaCl', 'Cl2', 'H2O'], 'CuO + 2HCl → CuCl2 + H2O'], ['NaOH', ['H2O', 'Fe(OH)3', 'NaCl'], 'CuCl2 + 2NaOH → Cu(OH)2↓ + 2NaCl']] },
  { s: ['Zn', 'ZnCl2', 'Zn(OH)2', 'ZnO'], steps: [['HCl', ['NaCl', 'H2O', 'KCl'], 'Zn + 2HCl → ZnCl2 + H2↑'], ['NaOH (недост.)', ['H2O', 'Cu(OH)2', 'HCl'], 'ZnCl2 + 2NaOH → Zn(OH)2↓ + 2NaCl'], ['нагревание', ['O2', 'H2O', 'HCl'], 'Zn(OH)2 → ZnO + H2O (t)']] },
  { s: ['Fe', 'FeCl2', 'Fe(OH)2', 'FeSO4'], steps: [['HCl', ['Cl2', 'NaCl', 'H2O'], 'Fe + 2HCl → FeCl2 + H2↑'], ['NaOH', ['Cu(OH)2', 'H2O', 'NaCl'], 'FeCl2 + 2NaOH → Fe(OH)2↓ + 2NaCl'], ['H2SO4', ['Na2SO4', 'SO3', 'BaSO4'], 'Fe(OH)2 + H2SO4 → FeSO4 + 2H2O']] },
  { s: ['Fe', 'FeCl3', 'Fe(OH)3', 'Fe2O3'], steps: [['Cl2', ['HCl', 'NaCl', 'KCl'], '2Fe + 3Cl2 → 2FeCl3'], ['NaOH', ['H2O', 'Cu(OH)2', 'HCl'], 'FeCl3 + 3NaOH → Fe(OH)3↓ + 3NaCl'], ['нагревание', ['H2O', 'HCl', 'NaOH'], '2Fe(OH)3 → Fe2O3 + 3H2O (t)']] },
  { s: ['S', 'SO2', 'SO3', 'H2SO4'], steps: [['O2', ['H2', 'H2O', 'Fe'], 'S + O2 → SO2'], ['O2 (кат.)', ['H2O', 'H2', 'NaOH'], '2SO2 + O2 ⇄ 2SO3'], ['H2O', ['H2', 'HCl', 'NaOH'], 'SO3 + H2O → H2SO4']] },
  { s: ['S', 'SO2', 'Na2SO3', 'SO2'], steps: [['O2', ['H2', 'Fe', 'H2O'], 'S + O2 → SO2'], ['NaOH', ['NaCl', 'Na2SO4', 'HCl'], 'SO2 + 2NaOH → Na2SO3 + H2O'], ['HCl', ['NaOH', 'O2', 'NaCl'], 'Na2SO3 + 2HCl → 2NaCl + SO2↑ + H2O']] },
  { s: ['P', 'P2O5', 'H3PO4', 'Ca3(PO4)2'], steps: [['O2 (изб.)', ['H2O', 'H2', 'Cl2'], '4P + 5O2 → 2P2O5'], ['H2O', ['HCl', 'H2', 'O2'], 'P2O5 + 3H2O → 2H3PO4'], ['Ca(OH)2', ['CaCO3', 'CaSO4', 'Ca3P2'], '2H3PO4 + 3Ca(OH)2 → Ca3(PO4)2↓ + 6H2O']] },
  { s: ['Ca', 'CaO', 'Ca(OH)2', 'CaCO3'], steps: [['O2', ['H2O', 'C', 'CO2'], '2Ca + O2 → 2CaO'], ['H2O', ['NaOH', 'H2', 'O2'], 'CaO + H2O → Ca(OH)2'], ['CO2', ['CO', 'C', 'NaHCO3'], 'Ca(OH)2 + CO2 → CaCO3↓ + H2O']] },
  { s: ['C', 'CO2', 'Na2CO3', 'CaCO3'], steps: [['O2 (изб.)', ['H2', 'H2O', 'CaO'], 'C + O2 → CO2'], ['NaOH', ['NaCl', 'Na2SO4', 'Na'], 'CO2 + 2NaOH → Na2CO3 + H2O'], ['CaCl2', ['CaO', 'Ca3(PO4)2', 'CaCO3'], 'Na2CO3 + CaCl2 → CaCO3↓ + 2NaCl']] },
  { s: ['Mg', 'MgO', 'MgCl2', 'Mg(OH)2'], steps: [['O2', ['H2', 'MgCO3', 'N2'], '2Mg + O2 → 2MgO'], ['HCl', ['NaCl', 'Cl2', 'KCl'], 'MgO + 2HCl → MgCl2 + H2O'], ['NaOH', ['H2O', 'Cu(OH)2', 'NaCl'], 'MgCl2 + 2NaOH → Mg(OH)2↓ + 2NaCl']] },
  { s: ['Al', 'AlCl3', 'Al(OH)3', 'Al2O3'], steps: [['HCl', ['NaCl', 'H2O', 'MgCl2'], '2Al + 6HCl → 2AlCl3 + 3H2↑'], ['NaOH (недост.)', ['H2O', 'Fe(OH)3', 'HCl'], 'AlCl3 + 3NaOH → Al(OH)3↓ + 3NaCl'], ['нагревание', ['O2', 'H2O', 'HCl'], '2Al(OH)3 → Al2O3 + 3H2O (t)']] },
  { s: ['Na', 'NaOH', 'NaCl', 'AgCl'], steps: [['H2O', ['O2', 'H2', 'NaCl'], '2Na + 2H2O → 2NaOH + H2↑'], ['HCl', ['Cl2', 'KCl', 'CuCl2 (тв.)'], 'NaOH + HCl → NaCl + H2O'], ['AgNO3', ['Ag', 'Ag2O', 'HCl'], 'NaCl + AgNO3 → AgCl↓ + NaNO3']] },
  { s: ['N2', 'NH3', 'NH4Cl', 'NH3'], steps: [['H2', ['H2O', 'HCl', 'O2'], 'N2 + 3H2 ⇄ 2NH3'], ['HCl', ['NaCl', 'Cl2', 'KCl'], 'NH3 + HCl → NH4Cl'], ['NaOH (t)', ['HCl', 'H2O', 'NaCl'], 'NH4Cl + NaOH → NaCl + NH3↑ + H2O (t)']] },
  { s: ['CuSO4', 'Cu(OH)2', 'CuO', 'Cu'], steps: [['NaOH', ['H2O', 'Fe(OH)3', 'NaCl'], 'CuSO4 + 2NaOH → Cu(OH)2↓ + Na2SO4'], ['нагревание', ['O2', 'H2O', 'NaOH'], 'Cu(OH)2 → CuO + H2O (t)'], ['H2 (t)', ['H2O', 'O2', 'HCl'], 'CuO + H2 → Cu + H2O']] },
  { s: ['Ba', 'Ba(OH)2', 'BaCO3', 'BaCl2'], steps: [['H2O', ['O2', 'NaOH', 'H2'], 'Ba + 2H2O → Ba(OH)2 + H2↑'], ['CO2', ['CO', 'C', 'CaCO3'], 'Ba(OH)2 + CO2 → BaCO3↓ + H2O'], ['HCl', ['NaCl', 'Cl2', 'KCl'], 'BaCO3 + 2HCl → BaCl2 + CO2↑ + H2O']] },
];

// Задание 22: шаблоны «раствор + избыток реагента → продукт». given — вещество в растворе, prod — что найти (масса осадка или объём газа)
export const CALC = [
  { eq: 'BaCl2 + Na2SO4 → BaSO4↓ + 2NaCl', given: 'BaCl2', excess: 'Na2SO4', prod: 'BaSO4', k: [1, 1], gas: false, what: 'массу осадка' },
  { eq: 'CuSO4 + 2NaOH → Cu(OH)2↓ + Na2SO4', given: 'CuSO4', excess: 'NaOH', prod: 'Cu(OH)2', k: [1, 1], gas: false, what: 'массу осадка' },
  { eq: 'AgNO3 + NaCl → AgCl↓ + NaNO3', given: 'AgNO3', excess: 'NaCl', prod: 'AgCl', k: [1, 1], gas: false, what: 'массу осадка' },
  { eq: 'CaCl2 + Na2CO3 → CaCO3↓ + 2NaCl', given: 'CaCl2', excess: 'Na2CO3', prod: 'CaCO3', k: [1, 1], gas: false, what: 'массу осадка' },
  { eq: 'FeCl3 + 3NaOH → Fe(OH)3↓ + 3NaCl', given: 'FeCl3', excess: 'NaOH', prod: 'Fe(OH)3', k: [1, 1], gas: false, what: 'массу осадка' },
  { eq: 'MgCl2 + 2KOH → Mg(OH)2↓ + 2KCl', given: 'MgCl2', excess: 'KOH', prod: 'Mg(OH)2', k: [1, 1], gas: false, what: 'массу осадка' },
  { eq: 'Na2SO4 + BaCl2 → BaSO4↓ + 2NaCl', given: 'Na2SO4', excess: 'BaCl2', prod: 'BaSO4', k: [1, 1], gas: false, what: 'массу осадка' },
  { eq: 'Na2CO3 + 2HCl → 2NaCl + CO2↑ + H2O', given: 'Na2CO3', excess: 'HCl', prod: 'CO2', k: [1, 1], gas: true, what: 'объём газа (н. у.)' },
  { eq: 'K2CO3 + 2HNO3 → 2KNO3 + CO2↑ + H2O', given: 'K2CO3', excess: 'HNO3', prod: 'CO2', k: [1, 1], gas: true, what: 'объём газа (н. у.)' },
  { eq: 'Na2S + 2HCl → 2NaCl + H2S↑', given: 'Na2S', excess: 'HCl', prod: 'H2S', k: [1, 1], gas: true, what: 'объём газа (н. у.)' },
  { eq: 'H2SO4 + BaCl2 → BaSO4↓ + 2HCl', given: 'H2SO4', excess: 'BaCl2', prod: 'BaSO4', k: [1, 1], gas: false, what: 'массу осадка' },
  { eq: 'Na3PO4 + 3AgNO3 → Ag3PO4↓ + 3NaNO3', given: 'Na3PO4', excess: 'AgNO3', prod: 'Ag3PO4', k: [1, 1], gas: false, what: 'массу осадка' },
  { eq: '2HCl + Na2CO3 → 2NaCl + CO2↑ + H2O', given: 'HCl', excess: 'Na2CO3', prod: 'CO2', k: [2, 1], gas: true, what: 'объём газа (н. у.)' },
  { eq: 'Zn + 2HCl → ZnCl2 + H2↑', given: 'HCl', excess: 'Zn', prod: 'H2', k: [2, 1], gas: true, what: 'объём водорода (н. у.)' },
];

// Задание 23: эксперимент. reagents — набор на столе; pick — какие два нужны; rx — [реакция, признак (ключ SIGNS), сокращённое ионное]
export const EXPERIMENTS = [
  { task: 'Дан раствор сульфата меди(II) {CuSO4}. Докажите, что в нём есть ионы {Cu^2+} и {SO4^2-}.', reagents: ['NaOH', 'BaCl2', 'HCl', 'NaCl', 'KNO3'], pick: ['NaOH', 'BaCl2'],
    rx: [['CuSO4 + 2NaOH → Cu(OH)2↓ + Na2SO4', 'blue', 'Cu^2+ + 2OH^- → Cu(OH)2↓'], ['CuSO4 + BaCl2 → BaSO4↓ + CuCl2', 'white', 'Ba^2+ + SO4^2- → BaSO4↓']] },
  { task: 'Дан раствор хлорида аммония {NH4Cl}. Докажите, что в нём есть ионы {NH4^+} и {Cl^-}.', reagents: ['NaOH', 'AgNO3', 'BaCl2', 'H2SO4', 'фенолфталеин'], pick: ['NaOH', 'AgNO3'],
    rx: [['NH4Cl + NaOH → NaCl + NH3↑ + H2O (t)', 'gasNH3', 'NH4^+ + OH^- → NH3↑ + H2O'], ['NH4Cl + AgNO3 → AgCl↓ + NH4NO3', 'white', 'Ag^+ + Cl^- → AgCl↓']] },
  { task: 'Дан раствор хлорида железа(III) {FeCl3}. Получите гидроксид железа(III) и растворите его.', reagents: ['NaOH', 'HCl', 'NaCl', 'Na2SO4', 'Cu'], pick: ['NaOH', 'HCl'],
    rx: [['FeCl3 + 3NaOH → Fe(OH)3↓ + 3NaCl', 'brown', 'Fe^3+ + 3OH^- → Fe(OH)3↓'], ['Fe(OH)3 + 3HCl → FeCl3 + 3H2O', 'dissolve', 'Fe(OH)3 + 3H^+ → Fe^3+ + 3H2O']] },
  { task: 'Дан раствор карбоната натрия {Na2CO3}. Докажите наличие карбонат-ионов и получите карбонат кальция.', reagents: ['HCl', 'CaCl2', 'NaOH', 'KNO3', 'Cu'], pick: ['HCl', 'CaCl2'],
    rx: [['Na2CO3 + 2HCl → 2NaCl + CO2↑ + H2O', 'gas', 'CO3^2- + 2H^+ → CO2↑ + H2O'], ['Na2CO3 + CaCl2 → CaCO3↓ + 2NaCl', 'white', 'Ca^2+ + CO3^2- → CaCO3↓']] },
  { task: 'Дан раствор серной кислоты {H2SO4}. Докажите кислую среду раствора и наличие сульфат-ионов.', reagents: ['метилоранж', 'BaCl2', 'NaCl', 'KNO3', 'Cu'], pick: ['метилоранж', 'BaCl2'],
    rx: [['H2SO4 + метилоранж', 'red', '— (индикатор показывает ионы H^+)'], ['H2SO4 + BaCl2 → BaSO4↓ + 2HCl', 'white', 'Ba^2+ + SO4^2- → BaSO4↓']] },
  { task: 'Дан раствор хлорида меди(II) {CuCl2}. Получите медь и докажите наличие хлорид-ионов.', reagents: ['Fe', 'AgNO3', 'Ag', 'NaNO3', 'H2SO4'], pick: ['Fe', 'AgNO3'],
    rx: [['CuCl2 + Fe → FeCl2 + Cu', 'copper', 'Cu^2+ + Fe → Fe^2+ + Cu'], ['CuCl2 + 2AgNO3 → 2AgCl↓ + Cu(NO3)2', 'white', 'Ag^+ + Cl^- → AgCl↓']] },
  { task: 'Дан раствор гидроксида натрия {NaOH}. Докажите щелочную среду и получите гидроксид меди(II).', reagents: ['фенолфталеин', 'CuSO4', 'KNO3', 'NaCl', 'BaSO4'], pick: ['фенолфталеин', 'CuSO4'],
    rx: [['NaOH + фенолфталеин', 'crimson', '— (индикатор показывает ионы OH^-)'], ['2NaOH + CuSO4 → Cu(OH)2↓ + Na2SO4', 'blue', 'Cu^2+ + 2OH^- → Cu(OH)2↓']] },
  { task: 'Дан раствор сульфида натрия {Na2S}. Получите сероводород и сульфид меди(II).', reagents: ['HCl', 'CuSO4', 'NaOH', 'KCl', 'Zn'], pick: ['HCl', 'CuSO4'],
    rx: [['Na2S + 2HCl → 2NaCl + H2S↑', 'gasSmell', 'S^2- + 2H^+ → H2S↑'], ['Na2S + CuSO4 → CuS↓ + Na2SO4', 'black', 'Cu^2+ + S^2- → CuS↓']] },
];
