// ─── КАНО: КРЮК БЕЗДНЫ — данные мира ───────────────────────────────────────────
export const WORLD = { w: 1280, h: 720 };
export const PLAY = { x: 122, y: 140, w: 1036, h: 532 };
export const ARENA = { x1: 148, y1: 166, x2: 1132, y2: 646 };
export const CENTER = { x: 640, y: 406 };
export const TAU = Math.PI * 2;

export const PATH_ORDER = ['fire', 'ice', 'storm', 'dark', 'spirit', 'blade', 'star', 'blood'];
export const PATHS = {
  fire:   { id: 'fire',   name: 'Огонь',  jp: '火', kanji: '火', color: '#ff7a4d', soft: '#ffb07a',
    resonance: { name: 'Тлеющий жар', desc: '+12% поджог, +30% урон горения.', apply(s) { s.burn += .12; s.burnMult += .3; } },
    apotheosis: { name: 'Инферно', desc: 'Горящие враги взрываются при смерти. Радиус взрывов +20.', apply(s) { s.burnExplode = true; s.explodeRadius += 20; } } },
  ice:    { id: 'ice',    name: 'Лёд',    jp: '氷', kanji: '氷', color: '#78dcff', soft: '#b7efff',
    resonance: { name: 'Стылый ветер', desc: '+15% охлаждение. Охлаждённые враги получают +15% урона.', apply(s) { s.chill += .15; s.chillVuln += .15; } },
    apotheosis: { name: 'Вечная мерзлота', desc: '+12% заморозка, +12% брони. Замороженные враги рассыпаются осколками.', apply(s) { s.freeze += .12; s.armor += .12; s.freezeShatter = true; } } },
  storm:  { id: 'storm',  name: 'Гроза',  jp: '雷', kanji: '雷', color: '#ffe066', soft: '#fff2a8',
    resonance: { name: 'Заряженный ритм', desc: '+12% скорость взмахов. Перезарядка рывка −15%.', apply(s) { s.rate *= 1.12; s.dashCd *= .85; } },
    apotheosis: { name: 'Небесный гнев', desc: 'Каждые 2.2 сек. молния бьёт по 2 врагам (70% урона). +10% разряд.', apply(s) { s.stormApo = true; s.shock += .1; } } },
  dark:   { id: 'dark',   name: 'Тьма',   jp: '闇', kanji: '闇', color: '#b58cff', soft: '#d9c2ff',
    resonance: { name: 'Сгущённые сумерки', desc: '+12% проклятие. Проклятые враги получают +15% урона.', apply(s) { s.curse += .12; s.curseVuln += .15; } },
    apotheosis: { name: 'Пустота', desc: 'Казнь врагов ниже +10% HP. Проклятые враги взрываются тьмой при смерти.', apply(s) { s.execute += .1; s.curseExplode = true; } } },
  spirit: { id: 'spirit', name: 'Дух',    jp: '霊', kanji: '霊', color: '#6ff2c8', soft: '#b8ffe9',
    resonance: { name: 'Шёпот духов', desc: '+1 дух-спутник, который атакует врагов.', apply(s) { s.spirits += 1; } },
    apotheosis: { name: 'Парад тысячи духов', desc: '+30% скорость атаки духов, +20% их урона. Снаряды духов пронзают врагов.', apply(s) { s.spiritRate *= 1.3; s.spiritDamage += .2; s.spiritPierce = true; } } },
  blade:  { id: 'blade',  name: 'Клинок', jp: '刃', kanji: '刃', color: '#ff8fb8', soft: '#ffc2d8',
    resonance: { name: 'Жажда стали', desc: '+1 клинок на орбите, +20% урон клинков.', apply(s) { s.orbitBlades += 1; s.bladeMult += .2; } },
    apotheosis: { name: 'Бездна клинков', desc: '+2 клинка на орбите, +30% урон клинков. +12% дальность крюка.', apply(s) { s.orbitBlades += 2; s.bladeMult += .3; s.range *= 1.12; s.bladeStorm = true; } } },
  star:   { id: 'star',   name: 'Звёзды', jp: '星', kanji: '星', color: '#ffcf70', soft: '#ffe8b8',
    resonance: { name: 'Гравитация звёзд', desc: '+1 звёздная волна за взмах. Волны самонаводятся.', apply(s) { s.waves += 1; s.waveHoming += 1.0; } },
    apotheosis: { name: 'Созвездие', desc: '+1 волна, +1 пронзание и +1 отскок волн, +8% крит. шанса.', apply(s) { s.waves += 1; s.wavePierce += 1; s.waveBounce += 1; s.crit += .08; } } },
  blood:  { id: 'blood',  name: 'Кровь',  jp: '血', kanji: '血', color: '#ff4f6d', soft: '#ff9aaa',
    resonance: { name: 'Алая жажда', desc: '+3% вампиризм, +2 макс. HP.', apply(s) { s.lifesteal += .03; s.maxHp += 2; } },
    apotheosis: { name: 'Багровый пир', desc: '+5% вампиризм, +2 макс. HP, +1 сек ярости. Урон выпускает кровавую волну.', apply(s) { s.lifesteal += .05; s.maxHp += 2; s.rageDuration += 1; s.bloodNova = true; } } },
};

export const RARITIES = {
  common:    { id: 'common',    name: 'Обычная',      color: '#9fb0c4', weight: 48, shop: 22 },
  rare:      { id: 'rare',      name: 'Редкая',       color: '#6cbcff', weight: 32, shop: 34 },
  epic:      { id: 'epic',      name: 'Эпическая',    color: '#c58bff', weight: 15, shop: 48 },
  legendary: { id: 'legendary', name: 'Легендарная',  color: '#ffd166', weight: 5,  shop: 66 },
};

export function stormStrike(s, every, targets, mult) {
  if (!s.stormStrikeEvery || every < s.stormStrikeEvery) {
    s.stormStrikeEvery = every; s.stormStrikeTargets = targets; s.stormStrikeMult = mult;
  } else if (every === s.stormStrikeEvery) {
    s.stormStrikeTargets = Math.max(s.stormStrikeTargets, targets);
    s.stormStrikeMult = Math.max(s.stormStrikeMult, mult);
  }
}

// ─── 56 реликвий + клеймо Кано ────────────────────────────────────────────────
export const RELICS = [
  // ОГОНЬ
  { id: 'fireSpark', name: 'Алая искра', kanji: '焔', path: 'fire', rarity: 'common', desc: '+12% шанс поджога. Горение наносит +25% урона.', apply(s) { s.burn += .12; s.burnMult += .25; } },
  { id: 'fireTalisman', name: 'Тёплый талисман', kanji: '符', path: 'fire', rarity: 'common', desc: '+10% урона. +10% шанс поджога.', apply(s) { s.damage *= 1.1; s.burn += .1; } },
  { id: 'fireLantern', name: 'Фонарь паломника', kanji: '灯', path: 'fire', rarity: 'rare', desc: 'Удары крюка с шансом 25% взрываются по площади. +15% поджог.', apply(s) { s.explosive += .25; s.burn += .15; } },
  { id: 'fireFox', name: 'Пепельная лиса', kanji: '狐', path: 'fire', rarity: 'rare', desc: 'Каждый 4-й взмах выпускает пронзающее лисье пламя (170% урона). +12% поджог.', apply(s) { s.foxFireEvery = 4; s.burn += .12; } },
  { id: 'fireHeart', name: 'Сердце вулкана', kanji: '熔', path: 'fire', rarity: 'epic', desc: '+25% урона и +25% поджог. Горящие враги взрываются при смерти.', apply(s) { s.damage *= 1.25; s.burn += .25; s.burnExplode = true; } },
  { id: 'fireDance', name: 'Танец кагура', kanji: '舞', path: 'fire', rarity: 'epic', desc: 'Рывок оставляет горящий след. Перезарядка рывка −20%, скорость +12%.', apply(s) { s.dashCd *= .8; s.speed *= 1.12; s.fireDash = true; } },
  { id: 'firePhoenix', name: 'Феникс', kanji: '鳳', path: 'fire', rarity: 'legendary', desc: 'Раз за забег возрождает с 3 сердцами и огненной вспышкой. +4 макс. HP, +20% урона.', apply(s) { s.maxHp += 4; s.damage *= 1.2; s.revives += 1; } },
  // ЛЁД
  { id: 'iceFrost', name: 'Иней', kanji: '霜', path: 'ice', rarity: 'common', desc: '+18% шанс охлаждения. Замедление сильнее на 8%.', apply(s) { s.chill += .18; s.chillPower += .08; } },
  { id: 'iceNeedle', name: 'Ледяная игла', kanji: '針', path: 'ice', rarity: 'common', desc: '+15% дальности крюка, +8% крит. шанса, +10% скорости волн.', apply(s) { s.range *= 1.15; s.crit += .08; s.waveSpeed *= 1.1; } },
  { id: 'iceMirror', name: 'Зеркало Юки-онны', kanji: '鏡', path: 'ice', rarity: 'rare', desc: '+12% шанс заморозки. +10% брони.', apply(s) { s.freeze += .12; s.armor += .1; } },
  { id: 'iceWhirl', name: 'Снежный вихрь', kanji: '雪', path: 'ice', rarity: 'rare', desc: 'Охлаждённые враги получают +20% урона. +12% шанс охлаждения.', apply(s) { s.chillVuln += .2; s.chill += .12; } },
  { id: 'iceShards', name: 'Осколки вечности', kanji: '結', path: 'ice', rarity: 'epic', desc: 'Замороженные враги разлетаются ледяными осколками. +1 волна за взмах, +10% заморозка.', apply(s) { s.waves += 1; s.freeze += .1; s.freezeShatter = true; } },
  { id: 'iceBreath', name: 'Дыхание зимы', kanji: '息', path: 'ice', rarity: 'epic', desc: 'Рывок выпускает ледяную волну, замораживая врагов. Перезарядка рывка −15%.', apply(s) { s.dashCd *= .85; s.iceDash = true; } },
  { id: 'iceZero', name: 'Абсолютный ноль', kanji: '絶', path: 'ice', rarity: 'legendary', desc: '+20% заморозка. Замороженные враги получают +50% урона и разрываются по площади. +15% урона.', apply(s) { s.freeze += .2; s.freezeVuln += .5; s.absoluteZero = true; s.damage *= 1.15; } },
  // ГРОЗА
  { id: 'stormCharge', name: 'Статический заряд', kanji: '電', path: 'storm', rarity: 'common', desc: '+18% шанс разряда. Цепь молнии поражает на 1 цель больше.', apply(s) { s.shock += .18; s.shockChains += 1; } },
  { id: 'stormDrum', name: 'Барабан Райдзина', kanji: '鼓', path: 'storm', rarity: 'common', desc: '+15% скорости взмахов. +8% скорости передвижения.', apply(s) { s.rate *= 1.15; s.speed *= 1.08; } },
  { id: 'stormRod', name: 'Громоотвод', kanji: '避', path: 'storm', rarity: 'rare', desc: '+15% шанс разряда и +1 цель цепи. Поражённые враги получают +15% урона.', apply(s) { s.shock += .15; s.shockChains += 1; s.shockVuln += .15; } },
  { id: 'stormFlash', name: 'Вспышка', kanji: '閃', path: 'storm', rarity: 'rare', desc: 'Рывок бьёт молнией до 3 врагов. Перезарядка рывка −20%.', apply(s) { s.dashCd *= .8; s.stormDash = true; } },
  { id: 'stormCage', name: 'Клетка Фарадея', kanji: '籠', path: 'storm', rarity: 'epic', desc: 'При получении урона бьёт молнией до 3 врагов. +15% брони, +20% шанс разряда.', apply(s) { s.armor += .15; s.shock += .2; s.thunderRetaliate = true; } },
  { id: 'stormBlade', name: 'Громовой клинок', kanji: '迅', path: 'storm', rarity: 'epic', desc: '+20% скорости взмахов, +12% урона, +1 цель цепи.', apply(s) { s.rate *= 1.2; s.damage *= 1.12; s.shockChains += 1; } },
  { id: 'stormHeart', name: 'Сердце Райдзина', kanji: '神', path: 'storm', rarity: 'legendary', desc: 'Каждый 6-й взмах призывает молнии на 4 врагов (130% урона). +20% разряд, +1 цель цепи.', apply(s) { s.shock += .2; s.shockChains += 1; stormStrike(s, 6, 4, 1.3); } },
  // ТЬМА
  { id: 'darkCandle', name: 'Чёрная свеча', kanji: '灯', path: 'dark', rarity: 'common', desc: '+12% шанс проклятия. Проклятые враги получают +15% урона.', apply(s) { s.curse += .12; s.curseVuln += .15; } },
  { id: 'darkEye', name: 'Кошачий глаз', kanji: '眼', path: 'dark', rarity: 'common', desc: '+12% крит. шанса.', apply(s) { s.crit += .12; } },
  { id: 'darkMoon', name: 'Тень луны', kanji: '影', path: 'dark', rarity: 'rare', desc: '+10% крит. шанса, +30% крит. урона, +6% скорости.', apply(s) { s.crit += .1; s.critMult += .3; s.speed *= 1.06; } },
  { id: 'darkDoll', name: 'Проклятая кукла', kanji: '呪', path: 'dark', rarity: 'rare', desc: 'Проклятые враги взрываются тьмой при смерти. +15% шанс проклятия.', apply(s) { s.curse += .15; s.curseExplode = true; } },
  { id: 'darkGaze', name: 'Взор бездны', kanji: '淵', path: 'dark', rarity: 'epic', desc: 'Казнит врагов ниже 15% HP. +20% урона по проклятым, +10% крит. шанса.', apply(s) { s.execute += .15; s.curseVuln += .2; s.crit += .1; } },
  { id: 'darkCloak', name: 'Плащ Мио', kanji: '帳', path: 'dark', rarity: 'epic', desc: 'Рывок оставляет взрыв тьмы, проклинающий врагов. +15% крит. шанса.', apply(s) { s.darkDash = true; s.crit += .15; } },
  { id: 'darkEclipse', name: 'Затмение', kanji: '蝕', path: 'dark', rarity: 'legendary', desc: 'Каждый 5-й взмах выпускает сокрушающую волну тьмы (200% урона, пронзает 2 цели). +20% проклятие, +25% урона.', apply(s) { s.eclipseEvery = 5; s.curse += .2; s.damage *= 1.25; } },
  // ДУХ
  { id: 'spiritCrane', name: 'Бумажный журавлик', kanji: '鶴', path: 'spirit', rarity: 'common', desc: '+1 дух-спутник, который атакует врагов.', apply(s) { s.spirits += 1; } },
  { id: 'spiritMagnet', name: 'Духовный магнит', kanji: '磁', path: 'spirit', rarity: 'common', desc: '+50% радиус сбора душ, +15% душ, +5% скорости.', apply(s) { s.pickupRadius *= 1.5; s.soulsMult *= 1.15; s.speed *= 1.05; } },
  { id: 'spiritFirefly', name: 'Светлячок', kanji: '蛍', path: 'spirit', rarity: 'rare', desc: '+1 дух. Скорость атаки духов +25%.', apply(s) { s.spirits += 1; s.spiritRate *= 1.25; } },
  { id: 'spiritMask', name: 'Маска кицунэ', kanji: '面', path: 'spirit', rarity: 'rare', desc: '+10% крит. шанса, +1 удача, +15% душ.', apply(s) { s.crit += .1; s.luck += 1; s.soulsMult *= 1.15; } },
  { id: 'spiritChorus', name: 'Хоровод духов', kanji: '環', path: 'spirit', rarity: 'epic', desc: '+2 духа. Урон духов +20%.', apply(s) { s.spirits += 2; s.spiritDamage += .2; } },
  { id: 'spiritBlessing', name: 'Благословение храма', kanji: '祝', path: 'spirit', rarity: 'epic', desc: '+4 макс. HP, +1 дух. Каждая очищенная комната лечит на полсердца.', apply(s) { s.maxHp += 4; s.spirits += 1; s.roomHeal += 1; } },
  { id: 'spiritKing', name: 'Царь духов', kanji: '王', path: 'spirit', rarity: 'legendary', desc: '+2 духа. Скорость атаки духов +30%, урон духов и крюка +25%. Снаряды духов пронзают.', apply(s) { s.spirits += 2; s.spiritRate *= 1.3; s.damage *= 1.25; s.spiritPierce = true; } },
  // КЛИНОК
  { id: 'bladeTanto', name: 'Танто', kanji: '短', path: 'blade', rarity: 'common', desc: '+1 клинок на орбите, +10% урона.', apply(s) { s.orbitBlades += 1; s.damage *= 1.1; } },
  { id: 'bladeFan', name: 'Заточенный веер', kanji: '扇', path: 'blade', rarity: 'common', desc: '+15% скорости взмахов, +8% скорости.', apply(s) { s.rate *= 1.15; s.speed *= 1.08; } },
  { id: 'bladeSickle', name: 'Кровавый серп', kanji: '鎌', path: 'blade', rarity: 'rare', desc: '+1 клинок на орбите. Клинки вызывают кровотечение.', apply(s) { s.orbitBlades += 1; s.bleed = true; } },
  { id: 'bladeWill', name: 'Стальная воля', kanji: '鋼', path: 'blade', rarity: 'rare', desc: '+15% дальности крюка, +20% урона клинков, +10% урона.', apply(s) { s.range *= 1.15; s.bladeMult += .2; s.damage *= 1.1; } },
  { id: 'bladeDance', name: 'Танец клинков', kanji: '舞', path: 'blade', rarity: 'epic', desc: '+2 клинка на орбите. Урон клинков +20%, их размер +15%.', apply(s) { s.orbitBlades += 2; s.bladeMult += .2; s.bladeSize *= 1.15; } },
  { id: 'bladeMirror', name: 'Зеркальный клинок', kanji: '刃', path: 'blade', rarity: 'epic', desc: 'Отражённые снаряды взрываются и наносят +50% урона. +15% скорости взмахов.', apply(s) { s.parryReflectMult += .5; s.parryExplode = true; s.rate *= 1.15; } },
  { id: 'bladeMurasame', name: 'Мурасамэ', kanji: '村', path: 'blade', rarity: 'legendary', desc: 'Каждый 4-й взмах выпускает проклятый полумесяц (180% урона). +2 клинка на орбите, +20% урона.', apply(s) { s.murasameEvery = 4; s.orbitBlades += 2; s.damage *= 1.2; } },
  // ЗВЁЗДЫ
  { id: 'starDust', name: 'Звёздная пыль', kanji: '星', path: 'star', rarity: 'common', desc: '+10% крит. шанса, +20% крит. урона.', apply(s) { s.crit += .1; s.critMult += .2; } },
  { id: 'starFall', name: 'Падающая звезда', kanji: '流', path: 'star', rarity: 'common', desc: '+1 звёздная волна за взмах (51% урона). +10% скорости волн.', apply(s) { s.waves += 1; s.waveDamage *= .85; s.waveSpeed *= 1.1; } },
  { id: 'starComet', name: 'Комета', kanji: '彗', path: 'star', rarity: 'rare', desc: 'Волны отскакивают к новой цели и самонаводятся. +15% скорости волн.', apply(s) { s.waveBounce += 1; s.waveHoming += 1.2; s.waveSpeed *= 1.15; } },
  { id: 'starMilky', name: 'Млечный путь', kanji: '天', path: 'star', rarity: 'rare', desc: '+1 волна за взмах. Волны пронзают на 1 цель больше.', apply(s) { s.waves += 1; s.wavePierce += 1; } },
  { id: 'starArcher', name: 'Созвездие стрелка', kanji: '弓', path: 'star', rarity: 'epic', desc: '+1 волна за взмах, +12% крит. шанса, волны сильнее самонаводятся.', apply(s) { s.waves += 1; s.crit += .12; s.waveHoming += .8; } },
  { id: 'starNova', name: 'Гиперновая', kanji: '爆', path: 'star', rarity: 'epic', desc: 'Критические удары взрываются по площади (60% урона). +30% крит. урона.', apply(s) { s.critExplode = true; s.critMult += .3; } },
  { id: 'starWish', name: 'Желание на звезду', kanji: '願', path: 'star', rarity: 'legendary', desc: 'Каждый 5-й взмах выпускает огромную звезду (200% урона, отскок 3, пронзает 2). +1 волна, +20% урона.', apply(s) { s.wishEvery = 5; s.waves += 1; s.damage *= 1.2; } },
  // КРОВЬ
  { id: 'bloodAmulet', name: 'Алый амулет', kanji: '血', path: 'blood', rarity: 'common', desc: '+4 макс. HP (лечит при получении). +8% урона.', apply(s) { s.maxHp += 4; s.damage *= 1.08; } },
  { id: 'bloodFang', name: 'Клык', kanji: '牙', path: 'blood', rarity: 'common', desc: '+4% вампиризма: удары восполняют здоровье.', apply(s) { s.lifesteal += .04; } },
  { id: 'bloodBandage', name: 'Багровый бинт', kanji: '帯', path: 'blood', rarity: 'rare', desc: '+5% вампиризма, +2 макс. HP, +5% брони.', apply(s) { s.lifesteal += .05; s.maxHp += 2; s.armor += .05; } },
  { id: 'bloodMoon', name: 'Кровавая луна', kanji: '月', path: 'blood', rarity: 'rare', desc: '+10% урона. Ниже половины HP урон дополнительно +25%.', apply(s) { s.damage *= 1.1; s.bloodMoon = true; } },
  { id: 'bloodDagger', name: 'Жертвенный кинжал', kanji: '犠', path: 'blood', rarity: 'epic', desc: '+30% урона, −4 макс. HP.', apply(s) { s.damage *= 1.3; s.maxHp -= 4; } },
  { id: 'bloodOni', name: 'Сердце они', kanji: '鬼', path: 'blood', rarity: 'epic', desc: 'Получая урон, выпускает кровавую волну (200% урона). +15% урона, +2 макс. HP.', apply(s) { s.bloodNova = true; s.damage *= 1.15; s.maxHp += 2; } },
  { id: 'bloodFeast', name: 'Багровый пир', kanji: '宴', path: 'blood', rarity: 'legendary', desc: '+8% вампиризма. Каждые 4 убийства лечат 1 сердце. Ярость длится +2 сек.', apply(s) { s.lifesteal += .08; s.feast = true; s.rageDuration += 2; } },
  // КЛЕЙМО ГЕРОЯ (не выпадает)
  { id: 'demonMark', name: 'Клеймо Кано', kanji: '鬼', path: 'blood', rarity: 'rare', exclusive: true, desc: 'Знак демона-крюка: +8% урона, +3% вампиризма, +1 сек Демонической ярости.', apply(s) { s.damage *= 1.08; s.lifesteal += .03; s.rageDuration += 1; } },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));
export const POOL_RELICS = RELICS.filter(r => !r.exclusive);

// ─── 28 именных синергий (2+2 реликвии двух путей) ───────────────────────────
const RAW_SYNERGIES = [
  ['fire', 'ice', 'Паровая вьюга', 'По охлаждённым врагам наносится +25% урона.', s => { s.fireIce = true; }],
  ['fire', 'storm', 'Гроза в пламени', 'Взрывы поджигают врагов. Удары крюка чаще взрываются (+15%).', s => { s.burnExplode = true; s.explosive += .15; }],
  ['fire', 'dark', 'Пепельный закат', 'Горение наносит +50% урона проклятым врагам. +10% проклятие.', s => { s.fireDark = true; s.curse += .1; }],
  ['fire', 'spirit', 'Светлячки огня', 'Духи поджигают врагов. +10% шанс поджога.', s => { s.spiritBurn = true; s.burn += .1; }],
  ['fire', 'blade', 'Раскалённый клинок', 'Клинки на орбите поджигают врагов. +20% урон клинков.', s => { s.bladeBurn = true; s.bladeMult += .2; }],
  ['fire', 'star', 'Солнечная вспышка', 'Радиус взрывов +30, шанс взрыва +15%, урон волн +10%.', s => { s.explodeRadius += 30; s.explosive += .15; s.waveDamage += .1; }],
  ['fire', 'blood', 'Кровавое пламя', 'Убийство горящего врага с шансом 35% лечит 1 HP.', s => { s.fireBlood = true; }],
  ['ice', 'storm', 'Ледяная буря', 'Расколотый лёд бьёт молнией по соседям. +1 цель цепи.', s => { s.freezeShock = true; s.shockChains += 1; }],
  ['ice', 'dark', 'Холодная тьма', 'Казнь срабатывает на +6% HP раньше. +8% заморозка, +10% проклятие.', s => { s.execute += .06; s.freeze += .08; s.curse += .1; }],
  ['ice', 'spirit', 'Снежные духи', 'Духи охлаждают врагов. +8% брони.', s => { s.spiritChill = true; s.armor += .08; }],
  ['ice', 'blade', 'Морозные клинки', 'Клинки на орбите охлаждают врагов. +15% урон клинков, +8% заморозка.', s => { s.bladeChill = true; s.bladeMult += .15; s.freeze += .08; }],
  ['ice', 'star', 'Ледяной дождь', 'Волны охлаждают и замораживают. +15% охлаждение, +5% заморозка, +8% крит.', s => { s.waveIce = true; s.chill += .15; s.freeze += .05; s.crit += .08; }],
  ['ice', 'blood', 'Стылая кровь', '+15% брони. Получая урон, выпускаете ледяную волну.', s => { s.armor += .15; s.iceArmorNova = true; }],
  ['storm', 'dark', 'Тёмная молния', '+1 цель цепи, +8% крит. шанса, +10% шанс разряда.', s => { s.shockChains += 1; s.crit += .08; s.shock += .1; }],
  ['storm', 'spirit', 'Духи грома', 'Духи вызывают разряд. +10% разряд, +15% скорость атаки духов.', s => { s.spiritShock = true; s.shock += .1; s.spiritRate *= 1.15; }],
  ['storm', 'blade', 'Электрический вихрь', 'Клинки на орбите вызывают разряд. +1 клинок, +10% разряд.', s => { s.bladeShock = true; s.orbitBlades += 1; s.shock += .1; }],
  ['storm', 'star', 'Метеоритный шторм', 'Каждый 5-й взмах призывает молнии на 3 врагов (85% урона). +8% крит.', s => { stormStrike(s, 5, 3, .85); s.crit += .08; }],
  ['storm', 'blood', 'Громовой пульс', 'При получении урона бьёте молнией до 3 врагов. +10% разряд, +2% вампиризм.', s => { s.thunderRetaliate = true; s.shock += .1; s.lifesteal += .02; }],
  ['dark', 'spirit', 'Тени-слуги', 'Духи проклинают врагов. +10% проклятие, +20% урон духов.', s => { s.spiritCurse = true; s.curse += .1; s.spiritDamage += .2; }],
  ['dark', 'blade', 'Клинок ночи', 'Клинки на орбите проклинают врагов. +25% урон клинков, +10% проклятие.', s => { s.bladeCurse = true; s.bladeMult += .25; s.curse += .1; }],
  ['dark', 'star', 'Чёрная дыра', 'Каждый 5-й взмах выпускает волну бездны (180% урона, пронзает 2). +8% крит, +5% казнь.', s => { s.blackHoleEvery = 5; s.crit += .08; s.execute += .05; }],
  ['dark', 'blood', 'Жатва душ', 'Убийство проклятого врага с шансом 25% лечит 1 HP. +3% вампиризм.', s => { s.curseHeal = true; s.lifesteal += .03; }],
  ['spirit', 'blade', 'Хоровод клинков', '+1 клинок на орбите, +1 дух, +15% урон клинков.', s => { s.orbitBlades += 1; s.spirits += 1; s.bladeMult += .15; }],
  ['spirit', 'star', 'Звёздные проводники', 'Снаряды духов самонаводятся и пронзают. Волны сильнее самонаводятся.', s => { s.spiritHoming = true; s.spiritPierce = true; s.waveHoming += 1; }],
  ['spirit', 'blood', 'Жертвенные духи', '+1 дух, +3% вампиризм, +2 макс. HP.', s => { s.spirits += 1; s.lifesteal += .03; s.maxHp += 2; }],
  ['blade', 'star', 'Звёздный серп', '+1 пронзание и +1 отскок волн, +10% крит. шанса, +15% урон волн.', s => { s.wavePierce += 1; s.waveBounce += 1; s.crit += .1; s.waveDamage += .15; }],
  ['blade', 'blood', 'Кровавая сеча', '+1 клинок на орбите, +20% урон клинков. Клинки восполняют здоровье.', s => { s.orbitBlades += 1; s.bladeMult += .2; s.bladeLifesteal = true; }],
  ['star', 'blood', 'Багровая звезда', 'Криты лечат (перезарядка 1.2 сек). +8% крит. шанса, +20% крит. урона.', s => { s.critLifesteal = true; s.crit += .08; s.critMult += .2; }],
];
export const SYNERGIES = RAW_SYNERGIES.map(([a, b, name, desc, apply]) => {
  const pair = [a, b].sort((x, y) => PATH_ORDER.indexOf(x) - PATH_ORDER.indexOf(y));
  return { key: 'syn:' + pair.join('+'), a: pair[0], b: pair[1], name, desc, apply };
});
export const SYNERGY_BY_KEY = Object.fromEntries(SYNERGIES.map(s => [s.key, s]));

// ─── Дары Бездны (выбор при новом уровне) ────────────────────────────────────
export const GIFTS = [
  { id: 'g_dmg', name: 'Острый ум', kanji: '知', desc: '+12% урона.', max: 5, apply(s) { s.damage *= 1.12; } },
  { id: 'g_rate', name: 'Жажда боя', kanji: '速', desc: '+10% скорости взмахов.', max: 5, apply(s) { s.rate *= 1.1; } },
  { id: 'g_speed', name: 'Лёгкий шаг', kanji: '歩', desc: '+8% скорости передвижения.', max: 4, apply(s) { s.speed *= 1.08; } },
  { id: 'g_hp', name: 'Второе дыхание', kanji: '息', desc: '+2 макс. HP и лечение на 2.', max: 5, apply(s) { s.maxHp += 2; } },
  { id: 'g_range', name: 'Длинный крюк', kanji: '長', desc: '+10% дальности крюка.', max: 3, apply(s) { s.range *= 1.1; } },
  { id: 'g_crit', name: 'Точный глаз', kanji: '眼', desc: '+8% крит. шанса.', max: 4, apply(s) { s.crit += .08; } },
  { id: 'g_critdmg', name: 'Убийственный взгляд', kanji: '殺', desc: '+25% крит. урона.', max: 4, apply(s) { s.critMult += .25; } },
  { id: 'g_arc', name: 'Широкий замах', kanji: '広', desc: '+12% дуги взмаха.', max: 3, apply(s) { s.arc *= 1.12; } },
  { id: 'g_armor', name: 'Зеркальная кожа', kanji: '盾', desc: '+6% брони.', max: 4, apply(s) { s.armor += .06; } },
  { id: 'g_souls', name: 'Душелов', kanji: '魂', desc: '+20% душ и +30% радиус сбора.', max: 3, apply(s) { s.soulsMult *= 1.2; s.pickupRadius *= 1.3; } },
  { id: 'g_luck', name: 'Удача странника', kanji: '福', desc: '+1 удача, +5% крит. шанса.', max: 3, apply(s) { s.luck += 1; s.crit += .05; } },
  { id: 'g_lifesteal', name: 'Вампиризм', kanji: '吸', desc: '+3% вампиризма.', max: 3, apply(s) { s.lifesteal += .03; } },
  { id: 'g_rage', name: 'Ярость демона', kanji: '怒', desc: '+15% урона в Демонической ярости и +1 сек к её длительности.', max: 3, apply(s) { s.ragePower += .15; s.rageDuration += 1; } },
  { id: 'g_wave', name: 'Крепкий хват', kanji: '握', desc: '+15% урона волн, +10% их скорости.', max: 3, apply(s) { s.waveDamage *= 1.15; s.waveSpeed *= 1.1; } },
  { id: 'g_cd', name: 'Перезарядка', kanji: '迅', desc: '−12% перезарядки рывка и техники.', max: 3, apply(s) { s.dashCd *= .88; s.activeCd *= .88; } },
  { id: 'g_reflect', name: 'Клеймо отражения', kanji: '反', desc: '+15% урона отражённых снарядов.', max: 4, apply(s) { s.parryReflectMult += .15; } },
];
export const GIFT_BY_ID = Object.fromEntries(GIFTS.map(g => [g.id, g]));

// ─── Персонажи: 5 на выбор, доступен только Кано ─────────────────────────────
export const CHARACTERS = [
  { id: 'kano', name: 'Кано', jp: 'カノウ', title: 'Демон-крюк', kanji: '鬼', color: '#ff3b52',
    available: true, relic: 'demonMark', rarity: 'rare',
    lore: 'Когда-то Кано сторожил врата Преисподней. Теперь он ломает их изнутри — крюком, выкованным из собственной цепи.',
    passive: { name: 'Жажда парирования', desc: 'Удар крюка по вражескому снаряду отражает его обратно и даёт заряд Ярости. 4 заряда — Демоническая ярость: +30% скорость атак, +25% урон, +8% вампиризм и кровавая волна с каждого взмаха.' },
    active: { name: 'Цепной крюк', key: 'Q', desc: 'Бросок крюка на цепи сквозь врагов и снаряды. Первая цель подтягивает Кано к себе. Перезарядка 8 сек.' },
    bars: { 'Урон': 5, 'Защита': 4, 'Скорость': 3, 'Дальность': 2 } },
  { id: 'yume', name: 'Юмэ', jp: 'ユメ', title: 'Лунная клинка', kanji: '月', color: '#7fb8ff', available: false,
    lore: 'Самурай из затонувшего клана луны. Её катана рассекает тени между вздохами.', hint: 'Откроется позже' },
  { id: 'reika', name: 'Рэйка', jp: 'レイカ', title: 'Громовая жрица', kanji: '雷', color: '#ffe066', available: false,
    lore: 'Жрица храма Райдзина, укротившая гром в собственных венах.', hint: 'Откроется позже' },
  { id: 'shion', name: 'Шион', jp: 'シオン', title: 'Теневая ведьма', kanji: '影', color: '#b58cff', available: false,
    lore: 'Ведьма, продавшая тень Бездне и получившая взамен запретные чары.', hint: 'Откроется позже' },
  { id: 'hotaru', name: 'Хотару', jp: 'ホタル', title: 'Звездочёт', kanji: '星', color: '#6ff2c8', available: false,
    lore: 'Странница, читающая судьбы по падающим звёздам.', hint: 'Откроется позже' },
];

// ─── Круги Бездны ────────────────────────────────────────────────────────────
export const FLOORS = [
  { id: 'gate', name: 'Багровые врата', jp: '紅の門', accent: '#ff4d6a', accent2: '#ff9a62', bgTop: '#12060f', bgMid: '#210916', bgBot: '#3a0d1f',
    tileA: '#2b1421', tileB: '#24101c', wallA: '#43192d', wallB: '#1c0b14', line: '#ff6b84',
    enemyPool: ['slime', 'slime', 'crow', 'eye'], elitePool: ['slime', 'crow', 'eye'], boss: 'oni', music: 1,
    intro: 'Врата, что дрожат под натиском демона.' },
  { id: 'garden', name: 'Лунный сад', jp: '月の庭', accent: '#78c8ff', accent2: '#b28cff', bgTop: '#060b1a', bgMid: '#0c1830', bgBot: '#152a4a',
    tileA: '#15263b', tileB: '#111e31', wallA: '#223b5c', wallB: '#0c1728', line: '#8ed4ff',
    enemyPool: ['eye', 'eye', 'slime', 'spider', 'lantern'], elitePool: ['eye', 'lantern', 'spider'], boss: 'kitsune', music: 1.12,
    intro: 'Сад, где лисы пьют лунный свет.' },
  { id: 'bamboo', name: 'Бамбуковый лабиринт', jp: '竹の迷宮', accent: '#5ee8a8', accent2: '#b6f26a', bgTop: '#06130f', bgMid: '#0b2119', bgBot: '#123826',
    tileA: '#132a22', tileB: '#0f221c', wallA: '#1d4436', wallB: '#0a1914', line: '#77f0b4',
    enemyPool: ['spider', 'spider', 'crow', 'mask', 'lantern'], elitePool: ['spider', 'mask', 'lantern'], boss: 'jorogumo', music: .89,
    intro: 'Тысяча глаз следит из бамбуковой чащи.' },
  { id: 'bridge', name: 'Небесный мост', jp: '天の橋', accent: '#ffc861', accent2: '#ff7a9c', bgTop: '#150a12', bgMid: '#2a1320', bgBot: '#4a1b2c',
    tileA: '#2c1a27', tileB: '#251521', wallA: '#4a2337', wallB: '#1b0c15', line: '#ffd07a',
    enemyPool: ['crow', 'crow', 'mask', 'lantern', 'eye'], elitePool: ['crow', 'mask', 'lantern'], boss: 'tengu', music: 1.26,
    intro: 'Мост из перьев и ветра ведёт к хозяину небес.' },
  { id: 'throne', name: 'Трон Бездны', jp: '深淵の玉座', accent: '#d58bff', accent2: '#ff4d80', bgTop: '#0c0614', bgMid: '#1a0a24', bgBot: '#2f103d',
    tileA: '#231331', tileB: '#1c0f29', wallA: '#3b1c50', wallB: '#130a1d', line: '#d59bff',
    enemyPool: ['mask', 'lantern', 'spider', 'eye', 'crow', 'lantern'], elitePool: ['mask', 'lantern', 'spider'], boss: 'izanami', music: .75,
    intro: 'Здесь царит та, чьё имя боятся произносить духи.' },
];
export function floorTheme(floor) {
  const base = FLOORS[(floor - 1) % FLOORS.length];
  const cycle = Math.floor((floor - 1) / FLOORS.length);
  if (!cycle) return base;
  return { ...base, name: base.name + ' · Глубина ' + (cycle + 1), jp: base.jp, endless: cycle };
}
export const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

// ─── Враги ───────────────────────────────────────────────────────────────────
export const ENEMY_TYPES = {
  slime:   { id: 'slime',   name: 'Слизень-ёкай',     hp: 26, r: 22, speed: 78,  dmg: 2, xp: 4, souls: 2, behavior: 'chase',   color: '#ff6b8a' },
  crow:    { id: 'crow',    name: 'Ворон-тэнгу',      hp: 20, r: 18, speed: 118, dmg: 2, xp: 4, souls: 2, behavior: 'dive',    color: '#9b8cff' },
  eye:     { id: 'eye',     name: 'Летучий глаз',     hp: 24, r: 20, speed: 92,  dmg: 2, xp: 5, souls: 3, behavior: 'shooter', color: '#ff5d8f' },
  lantern: { id: 'lantern', name: 'Фонарь-хитоцумэ',  hp: 40, r: 24, speed: 46,  dmg: 2, xp: 6, souls: 4, behavior: 'radial',  color: '#ffb347' },
  mask:    { id: 'mask',    name: 'Они-маска',        hp: 62, r: 26, speed: 62,  dmg: 3, xp: 8, souls: 5, behavior: 'charger', color: '#ff4d4d' },
  spider:  { id: 'spider',  name: 'Паук-дзёро',       hp: 18, r: 18, speed: 138, dmg: 2, xp: 4, souls: 2, behavior: 'weaver',  color: '#b478ff' },
};

export const BOSSES = {
  oni:     { id: 'oni',     name: 'Сёгун Ака-Они', title: 'Багровый полководец', jp: '赤鬼将軍', hp: 440, r: 56, speed: 80,  contact: 3, color: '#ff4d5e', pattern: ['charge', 'slam', 'summon', 'charge', 'rings'] },
  kitsune: { id: 'kitsune', name: 'Кицунэ-но-Маэ', title: 'Девятихвостая чаровница', jp: '九尾の前', hp: 540, r: 50, speed: 104, contact: 3, color: '#8fd4ff', pattern: ['fan', 'rings', 'spiral', 'teleport_fan'] },
  jorogumo:{ id: 'jorogumo',name: 'Дзёро-Гумо',    title: 'Ткачиха кошмаров', jp: '絡新婦', hp: 620, r: 52, speed: 86,  contact: 3, color: '#c27bff', pattern: ['web', 'lunge', 'spiral', 'web_summon'] },
  tengu:   { id: 'tengu',   name: 'Тэнгу-Владыка', title: 'Хозяин небес', jp: '天狗', hp: 720, r: 54, speed: 120, contact: 3, color: '#ffb04d', pattern: ['feathers', 'dive', 'cross', 'spiral'] },
  izanami: { id: 'izanami', name: 'Идзанами',      title: 'Королева Бездны', jp: '伊弉冉', hp: 980, r: 58, speed: 78,  contact: 4, color: '#d58bff', pattern: ['rings', 'hands', 'spiral', 'souls', 'hands', 'spiral'] },
};

// ─── Расчёт характеристик ───────────────────────────────────────────────────
export function baseStats() {
  return {
    damage: 16, rate: 2.35, speed: 260, maxHp: 14,
    crit: 0.08, critMult: 1.85, armor: 0.04,
    range: 112, arc: 2.35, hookSize: 1,
    waves: 0, waveDamage: 0.6, wavePierce: 0, waveBounce: 0, waveHoming: 0, waveSpeed: 1,
    burn: 0, burnMult: 1, chill: 0, chillPower: 0.32, chillVuln: 0, freeze: 0, freezeVuln: 0,
    shock: 0, shockChains: 1, shockVuln: 0, curse: 0, curseVuln: 0.15, execute: 0,
    lifesteal: 0, luck: 0, soulsMult: 1, pickupRadius: 84,
    parryReflectMult: 1, explosive: 0, explodeRadius: 64, explodeMult: 0.65,
    orbitBlades: 0, bladeMult: 1, bladeSize: 1,
    spirits: 0, spiritRate: 1.0, spiritDamage: 0.5,
    dashCd: 1.5, activeCd: 8, activePower: 1, revives: 0, roomHeal: 0,
    rageDuration: 6, ragePower: 0,
    stormStrikeEvery: 0, stormStrikeTargets: 0, stormStrikeMult: 1,
  };
}

export function computeStats(heroId, relicIds, giftStacks, opts = {}) {
  const s = baseStats();
  // аура демона-крюка: базовая жажда парирования
  s.parryReflect = true;
  const ids = relicIds || [];
  // геройские особенности (пока доступен только Кано)
  if (heroId === 'kano') { s.speed *= 1.02; }
  for (const id of ids) { const r = RELIC_BY_ID[id]; if (r) r.apply(s); }
  for (const g of (giftStacks || [])) {
    const def = GIFT_BY_ID[g.id]; if (!def) continue;
    for (let i = 0; i < g.stacks; i++) def.apply(s);
  }
  const counts = Object.fromEntries(PATH_ORDER.map(p => [p, 0]));
  for (const id of ids) { const r = RELIC_BY_ID[id]; if (r && counts[r.path] !== undefined) counts[r.path]++; }
  for (const p of PATH_ORDER) {
    const path = PATHS[p];
    if (counts[p] >= 2) path.resonance.apply(s);
    if (counts[p] >= 4) path.apotheosis.apply(s);
  }
  for (const syn of SYNERGIES) {
    if (counts[syn.a] >= 2 && counts[syn.b] >= 2) syn.apply(s);
  }
  // ограничители
  s.armor = Math.min(.7, s.armor);
  s.spread = 0;
  s.burn = Math.min(1, s.burn); s.chill = Math.min(.95, s.chill); s.freeze = Math.min(.85, s.freeze);
  s.shock = Math.min(1, s.shock); s.curse = Math.min(1, s.curse);
  s.chillPower = Math.min(.72, s.chillPower);
  s.crit = Math.min(.85, s.crit);
  s.rate = Math.min(9, s.rate);
  s.waves = Math.min(7, s.waves);
  s.orbitBlades = Math.min(10, s.orbitBlades);
  s.spirits = Math.min(8, s.spirits);
  s.range = Math.min(240, s.range);
  s.arc = Math.min(3.8, s.arc);
  s.dashCd = Math.max(.45, s.dashCd);
  s.activeCd = Math.max(3.5, s.activeCd);
  s.maxHp = Math.max(4, Math.round(s.maxHp));
  s.luck += opts.bonusLuck || 0;
  s.counts = counts;
  let dom = 'blood', best = -1;
  for (const p of ['blood', 'blade', 'star', 'fire', 'ice', 'storm', 'dark', 'spirit']) {
    if (counts[p] > best) { best = counts[p]; dom = p; }
  }
  s.dominant = dom;
  s.activeSynergies = SYNERGIES.filter(sy => counts[sy.a] >= 2 && counts[sy.b] >= 2);
  s.activeResonances = PATH_ORDER.filter(p => counts[p] >= 2).map(p => ({ path: p, tier: counts[p] >= 4 ? 2 : 1 }));
  return s;
}

export function xpForLevel(level) {
  return Math.round(20 + (level - 1) * 16 + Math.pow(level - 1, 1.6) * 5);
}

export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function dist2(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }
export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
export function angleTo(ax, ay, bx, by) { return Math.atan2(by - ay, bx - ax); }
export function angDiff(a, b) { let d = (a - b + Math.PI) % TAU; if (d < 0) d += TAU; return d - Math.PI; }
export function rand(a = 1, b) { if (b === undefined) { b = a; a = 0; } return a + Math.random() * (b - a); }
export function randi(a, b) { return Math.floor(rand(a, b + 1)); }
export function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
export function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function fmt(n) { return Math.round(n).toLocaleString('ru-RU'); }
