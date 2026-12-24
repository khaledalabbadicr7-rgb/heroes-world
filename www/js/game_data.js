export const STYLES = {
  rural: {
    id: 'rural', label: 'ريفي', icon: '🌾', badge: '🌾 زي ريفي',
    tunic: 0x3b7a4c, accent: 0xe6b84c, pants: 0x5c3e26, boots: 0x3b2616,
    aura: 0x4ade80, cssAura: '#4ade80', hat: 0xebd07a, hatBand: 0x8a4320
  },
  urban: {
    id: 'urban', label: 'متمدن', icon: '🏙️', badge: '🏙️ زي متمدن',
    tunic: 0x1e4ea8, accent: 0x38bdf8, pants: 0x182233, boots: 0xe2e8f0,
    aura: 0x38bdf8, cssAura: '#38bdf8', hat: 0x0f172a, hatBand: 0xf59e0b
  },
  villager: {
    id: 'villager', label: 'قروي', icon: '🏡', badge: '🏡 زي قروي',
    tunic: 0x9b2c1a, accent: 0xf5cf7a, pants: 0x2a2662, boots: 0x431805,
    aura: 0xf59e0b, cssAura: '#f59e0b', hat: 0xf4e3be, hatBand: 0x9b2c1a
  }
};

export const HEROES = [
  { id: 'lucy',     name: 'لوسي',         gender: 'female', role: 'مبارزة رشيقة',          img: './assets/hero_lucy.png',     skin: 0xf8d4ba, hair: 0x8f3a1c, hairType: 'ponytail', eyeHex: '#2f6e49', accent: 0x34d399, baseHp: 125, baseAtk: 22, baseSpeed: 10.6, crit: 0.16, dashCd: 2.2 },
  { id: 'bousy',    name: 'بوسي',         gender: 'female', role: 'صيادة سريعة الضربات',   img: './assets/hero_bousy.png',    skin: 0xf5caa6, hair: 0xd99b38, hairType: 'bob',      eyeHex: '#15803d', accent: 0xa3e635, baseHp: 118, baseAtk: 21, baseSpeed: 11.2, crit: 0.25, dashCd: 2.0 },
  { id: 'lolita',   name: 'لوليتا',       gender: 'female', role: 'ساحرة الطاقة النجمية',  img: './assets/hero_lolita.png',   skin: 0xfde2d0, hair: 0x5c4294, hairType: 'twin',     eyeHex: '#6d28d9', accent: 0xc084fc, baseHp: 116, baseAtk: 26, baseSpeed: 10.2, crit: 0.19, dashCd: 2.1 },
  { id: 'misa',     name: 'ميسا',         gender: 'female', role: 'حارسة الفجر المدرعة',   img: './assets/hero_misa.png',     skin: 0xefcaa8, hair: 0x1e2028, hairType: 'long',     eyeHex: '#0f766e', accent: 0xfde047, baseHp: 165, baseAtk: 20, baseSpeed: 9.7,  crit: 0.12, dashCd: 2.4, shield: true },
  { id: 'teoman',   name: 'تيومان',       gender: 'male',   role: 'محارب السيف الذهبي',    img: './assets/hero_teoman.png',   skin: 0xeabf98, hair: 0x26262c, hairType: 'spiky',    eyeHex: '#b45309', accent: 0xf97316, baseHp: 148, baseAtk: 29, baseSpeed: 9.9,  crit: 0.16, dashCd: 2.4, armor: true },
  { id: 'bedromen', name: 'بيدرومين',     gender: 'male',   role: 'عملاق الفأس الأسطوري',  img: './assets/hero_bedromen.png', skin: 0xdca780, hair: 0x5c3820, hairType: 'beard',    eyeHex: '#374151', accent: 0xfb923c, baseHp: 188, baseAtk: 25, baseSpeed: 9.2,  crit: 0.12, dashCd: 2.6, armor: true, big: true },
  { id: 'noyan',    name: 'نويان',        gender: 'male',   role: 'قناص رمح البرق',        img: './assets/hero_noyan.png',    skin: 0xefd0b0, hair: 0x181c28, hairType: 'swept',    eyeHex: '#0284c7', accent: 0x38bdf8, baseHp: 134, baseAtk: 25, baseSpeed: 10.5, crit: 0.21, dashCd: 2.0 },
  { id: 'sezen',    name: 'سيزن أكروبات', gender: 'male',   role: 'بهلوان الخناجر الذهبية',img: './assets/hero_sezen.png',    skin: 0xf0c8a5, hair: 0xb87635, hairType: 'acrobat',  eyeHex: '#ca8a04', accent: 0xeab308, baseHp: 122, baseAtk: 23, baseSpeed: 12.2, crit: 0.23, dashCd: 1.4, acrobat: true }
];

export const WEAPONS = [
  { id: 'wood_blade',      name: 'خنجر البداية',         icon: '🗡️', price: 0,    type: 'melee',  dmg: 14, range: 3.6,  arc: 1.9, cd: 0.34, knock: 7.5,  color: 0xdbeafe, hex: '#dbeafe', desc: 'خنجر فولاذي خفيف لبدء المغامرة.' },
  { id: 'steel_sword',     name: 'السيف الفولاذي',       icon: '⚔️', price: 120,  type: 'melee',  dmg: 26, range: 4.3,  arc: 2.2, cd: 0.36, knock: 9.5,  color: 0x7dd3fc, hex: '#7dd3fc', desc: 'سيف لامع بمدى أوسع وضربات أقوى.' },
  { id: 'battle_axe',      name: 'فأس المحارب',          icon: '🪓', price: 260,  type: 'melee',  dmg: 44, range: 4.8,  arc: 2.6, cd: 0.52, knock: 14.0, color: 0xfb923c, hex: '#fb923c', desc: 'فأس ضخم يبعثر الوحوش للخلف.' },
  { id: 'hunter_bow',      name: 'قوس الصياد',           icon: '🏹', price: 380,  type: 'ranged', dmg: 26, range: 20.0, projSpeed: 28, cd: 0.32, knock: 5.5, color: 0xfde047, hex: '#fde047', projType: 'arrow', desc: 'سهام طاقة سريعة تصيب من بعيد.' },
  { id: 'lightning_spear', name: 'رمح البرق',            icon: '🔱', price: 560,  type: 'melee',  dmg: 52, range: 5.8,  arc: 1.4, cd: 0.39, knock: 10.5, color: 0x38bdf8, hex: '#38bdf8', spark: true, desc: 'رمح طويل يطلق صاعقة كهربائية.' },
  { id: 'magic_staff',     name: 'عصا النور السحرية',    icon: '🪄', price: 780,  type: 'ranged', dmg: 46, range: 21.0, projSpeed: 21, cd: 0.44, knock: 6.5, color: 0xc084fc, hex: '#c084fc', projType: 'orb', homing: true, desc: 'كرات نور نجمية تتبع الوحوش.' },
  { id: 'golden_blades',   name: 'السيف الذهبي المزدوج', icon: '✨', price: 1100, type: 'melee',  dmg: 64, range: 5.1,  arc: Math.PI * 2, cd: 0.29, knock: 11.0, color: 0xfacc15, hex: '#facc15', desc: 'هجوم دوراني ذهبي 360° حول البطل.' },
  { id: 'star_cannon',     name: 'مدفع النجوم',          icon: '🌟', price: 1550, type: 'ranged', dmg: 98, range: 22.0, projSpeed: 23, cd: 0.58, knock: 13.5, color: 0xfbbf24, hex: '#fbbf24', projType: 'star', explodeRadius: 5.5, desc: 'قذيفة نجمية تنفجر في مساحة واسعة!' }
];

export const UPGRADES = [
  { id: 'potion', name: 'جرعة شفاء',   icon: '🧪', basePrice: 40, desc: 'تستعيد 55% من صحتك فوراً أثناء المعركة.', consumable: true },
  { id: 'armor',  name: 'درع الحماية', icon: '🛡️', basePrice: 90, step: 85, max: 6, desc: '+22 صحة قصوى وتقليل الضرر القادم.' },
  { id: 'boots',  name: 'حذاء السرعة', icon: '🥾', basePrice: 85, step: 80, max: 6, desc: '+سرعة حركة وتقليل وقت المهارة.' },
  { id: 'charm',  name: 'تعويذة القوة',icon: '🔥', basePrice: 110, step: 95, max: 6, desc: '+8 ضرر إضافي لجميع الأسلحة.' }
];

export const STAGES = [
  {
    id: 1, name: 'وادي السهول الخضراء', icon: '🌿', bgImg: './assets/arena_plains.jpg',
    skyTop: 0x2f68a8, skyBot: 0xf2c98a, fog: 0xc2d5a0, groundA: 0x4b8742, groundB: 0x6ba655, rim: 0x3b6e34,
    waves: [{ type: 'slime', count: 5 }, { type: 'slime', count: 3, type2: 'boar', count2: 3 }, { type: 'goblin', count: 4, type2: 'boar', count2: 3 }],
    boss: { key: 'ogre', name: 'غول الغابة الأكبر', hp: 560, dmg: 18, speed: 5.5, radius: 2.2, color: 0x3a6f28, accent: 0x4ade80, rewardCoins: 180, rewardXp: 120 }
  },
  {
    id: 2, name: 'القرية المهجورة', icon: '🏚️', bgImg: './assets/arena_village.jpg',
    skyTop: 0x383a59, skyBot: 0xe39e68, fog: 0x9b8270, groundA: 0x695a46, groundB: 0x857258, rim: 0x4f4438,
    waves: [{ type: 'bandit', count: 5 }, { type: 'crow', count: 4, type2: 'skeleton', count2: 3 }, { type: 'bandit', count: 4, type2: 'skeleton', count2: 4 }],
    boss: { key: 'warlord', name: 'قائد قطاع الطرق', hp: 880, dmg: 24, speed: 6.2, radius: 2.2, color: 0x8c3318, accent: 0xf59e0b, rewardCoins: 290, rewardXp: 180 }
  },
  {
    id: 3, name: 'كثبان الصحراء الذهبية', icon: '🏜️', bgImg: './assets/arena_desert.jpg',
    skyTop: 0x3b72b5, skyBot: 0xffd584, fog: 0xe5be7a, groundA: 0xc99c55, groundB: 0xe2ba71, rim: 0xa67c3b,
    waves: [{ type: 'scorpion', count: 5 }, { type: 'sandmage', count: 3, type2: 'scorpion', count2: 4 }, { type: 'bandit', count: 4, type2: 'sandmage', count2: 4 }],
    boss: { key: 'scorpion', name: 'عقرب الرمال العملاق', hp: 1280, dmg: 30, speed: 6.0, radius: 2.4, color: 0xa37816, accent: 0xfacc15, rewardCoins: 430, rewardXp: 250 }
  },
  {
    id: 4, name: 'أطلال المدينة القديمة', icon: '🏛️', bgImg: './assets/arena_ruins.jpg',
    skyTop: 0x131e3a, skyBot: 0x4b79a8, fog: 0x2c466b, groundA: 0x485669, groundB: 0x62738a, rim: 0x2b3648,
    waves: [{ type: 'skeleton', count: 5, type2: 'golem', count2: 2 }, { type: 'golem', count: 3, type2: 'shadow', count2: 4 }, { type: 'shadow', count: 5, type2: 'golem', count2: 3 }],
    boss: { key: 'colossus', name: 'حارس الحجر الأسطوري', hp: 1780, dmg: 36, speed: 5.2, radius: 2.6, color: 0x3f546e, accent: 0x38bdf8, rewardCoins: 620, rewardXp: 340 }
  },
  {
    id: 5, name: 'قلعة البركان المظلم', icon: '🌋', bgImg: './assets/arena_volcano.jpg',
    skyTop: 0x220c14, skyBot: 0xc24921, fog: 0x5c2218, groundA: 0x3a2422, groundB: 0x523029, rim: 0xff5a1f,
    waves: [{ type: 'imp', count: 6, type2: 'knight', count2: 2 }, { type: 'knight', count: 4, type2: 'imp', count2: 5 }, { type: 'lava_beast', count: 3, type2: 'knight', count2: 4 }],
    boss: { key: 'dragon', name: 'ملك التنانين القرمزي', hp: 2500, dmg: 44, speed: 6.4, radius: 2.8, color: 0x6b1414, accent: 0xff6b2b, rewardCoins: 950, rewardXp: 500 }
  }
];

export const ENEMY_TYPES = {
  slime:      { name: 'سلايم بلوري',  hp: 46,  dmg: 9,  speed: 4.4, radius: 0.9,  color: 0x22c55e, rim: 0x86efac, coins: 9,  xp: 10 },
  boar:       { name: 'خنزير بري',    hp: 70,  dmg: 13, speed: 5.7, radius: 1.0,  color: 0x7c3e18, rim: 0xfbbf24, coins: 13, xp: 14 },
  goblin:     { name: 'عفريت الغابة', hp: 76,  dmg: 14, speed: 5.4, radius: 0.95, color: 0x65a30d, rim: 0xbef264, coins: 16, xp: 16 },
  bandit:     { name: 'قاطع طريق',    hp: 102, dmg: 17, speed: 5.8, radius: 1.0,  color: 0xb45309, rim: 0xfde68a, coins: 20, xp: 20 },
  crow:       { name: 'غراب مقاتل',   hp: 68,  dmg: 15, speed: 6.9, radius: 0.85, color: 0x312e81, rim: 0xa5b4fc, coins: 18, xp: 18, fly: true },
  skeleton:   { name: 'هيكل عظمي',    hp: 118, dmg: 19, speed: 5.1, radius: 1.0,  color: 0xcbd5e1, rim: 0xf8fafc, coins: 24, xp: 24 },
  scorpion:   { name: 'عقرب الرمال',  hp: 138, dmg: 22, speed: 5.8, radius: 1.05, color: 0xca8a04, rim: 0xfef08a, coins: 28, xp: 28 },
  sandmage:   { name: 'ساحر الرمل',   hp: 110, dmg: 24, speed: 4.5, radius: 1.0,  color: 0xea580c, rim: 0xfed7aa, coins: 32, xp: 32, ranged: true },
  golem:      { name: 'حارس حجري',    hp: 230, dmg: 28, speed: 3.9, radius: 1.35, color: 0x475569, rim: 0x38bdf8, coins: 40, xp: 38, armored: true },
  shadow:     { name: 'شبح الظل',     hp: 142, dmg: 30, speed: 7.2, radius: 0.95, color: 0x312e81, rim: 0xc084fc, coins: 42, xp: 40, fly: true },
  imp:        { name: 'عفريت النار',  hp: 150, dmg: 28, speed: 6.6, radius: 0.95, color: 0xdc2626, rim: 0xfdba74, coins: 44, xp: 42, ranged: true },
  knight:     { name: 'فارس مظلم',    hp: 270, dmg: 34, speed: 5.1, radius: 1.25, color: 0x1e293b, rim: 0xf59e0b, coins: 56, xp: 52, armored: true },
  lava_beast: { name: 'وحش الحمم',    hp: 330, dmg: 38, speed: 4.8, radius: 1.4,  color: 0x991b1b, rim: 0xfb923c, coins: 68, xp: 64, armored: true }
};
