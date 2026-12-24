extends Node
## قاعدة البيانات المركزية للعبة "أرض الأبطال" (Heroes, Styles, Weapons, Stages, Biomes)

const STYLES := {
	"rural": { "id": "rural", "label": "ريفي", "shirt": Color("#4d7c46"), "accent": Color("#d9a441") },
	"urban": { "id": "urban", "label": "متمدن", "shirt": Color("#2563eb"), "accent": Color("#38bdf8") },
	"villager": { "id": "villager", "label": "قروي", "shirt": Color("#9a3412"), "accent": Color("#f5d08a") },
}

const HEROES := [
	# بطلات (4)
	{ "id": "lucy", "name": "لوسي", "gender": "female", "role": "مبارزة رشيقة", "hp": 125, "atk": 22, "speed": 225.0, "crit": 0.14, "dash_cd": 2.3 },
	{ "id": "bousy", "name": "بوسي", "gender": "female", "role": "صيادة سريعة الضربات", "hp": 118, "atk": 21, "speed": 238.0, "crit": 0.24, "dash_cd": 2.0 },
	{ "id": "lolita", "name": "لوليتا", "gender": "female", "role": "ساحرة الطاقة المضيئة", "hp": 115, "atk": 25, "speed": 216.0, "crit": 0.18, "dash_cd": 2.2 },
	{ "id": "misa", "name": "ميسا", "gender": "female", "role": "حارسة قوية الدفاع", "hp": 158, "atk": 20, "speed": 206.0, "crit": 0.10, "dash_cd": 2.5 },
	# أبطال (4)
	{ "id": "teoman", "name": "تيومان", "gender": "male", "role": "محارب شرس الضربات", "hp": 145, "atk": 28, "speed": 208.0, "crit": 0.15, "dash_cd": 2.5 },
	{ "id": "bedromen", "name": "بيدرومين", "gender": "male", "role": "عملاق صلب التحمل", "hp": 180, "atk": 24, "speed": 194.0, "crit": 0.10, "dash_cd": 2.7 },
	{ "id": "noyan", "name": "نويان", "gender": "male", "role": "قناص ومخطط بارع", "hp": 132, "atk": 24, "speed": 222.0, "crit": 0.20, "dash_cd": 2.1 },
	{ "id": "sezen", "name": "سيزن أكروبات", "gender": "male", "role": "بهلوان سريع وخفيف", "hp": 120, "atk": 22, "speed": 258.0, "crit": 0.22, "dash_cd": 1.45, "acrobat": true },
]

const WEAPONS := [
	{ "id": "wood_blade", "name": "خنجر البداية", "price": 0, "type": "melee", "dmg": 14, "range": 70.0, "cd": 0.34 },
	{ "id": "steel_sword", "name": "السيف الفولاذي", "price": 120, "type": "melee", "dmg": 26, "range": 86.0, "cd": 0.36 },
	{ "id": "battle_axe", "name": "فأس المحارب", "price": 260, "type": "melee", "dmg": 44, "range": 94.0, "cd": 0.54 },
	{ "id": "hunter_bow", "name": "قوس الصياد", "price": 380, "type": "ranged", "dmg": 26, "range": 390.0, "cd": 0.32 },
	{ "id": "lightning_spear", "name": "رمح البرق", "price": 560, "type": "melee", "dmg": 52, "range": 122.0, "cd": 0.40 },
	{ "id": "magic_staff", "name": "عصا النور السحرية", "price": 780, "type": "ranged", "dmg": 46, "range": 380.0, "cd": 0.44 },
	{ "id": "golden_blades", "name": "السيف الذهبي المزدوج", "price": 1100, "type": "melee", "dmg": 64, "range": 102.0, "cd": 0.29 },
	{ "id": "star_cannon", "name": "مدفع النجوم", "price": 1550, "type": "ranged", "dmg": 98, "range": 400.0, "cd": 0.60 },
]

const STAGES := [
	{ "id": 1, "name": "وادي السهول الخضراء", "boss_name": "غول الغابة الأكبر", "boss_hp": 560, "reward": 180 },
	{ "id": 2, "name": "القرية المهجورة", "boss_name": "قائد قطاع الطرق", "boss_hp": 880, "reward": 290 },
	{ "id": 3, "name": "كثبان الصحراء الذهبية", "boss_name": "عقرب الرمال العملاق", "boss_hp": 1280, "reward": 430 },
	{ "id": 4, "name": "أطلال المدينة القديمة", "boss_name": "حارس الحجر الأسطوري", "boss_hp": 1780, "reward": 620 },
	{ "id": 5, "name": "قلعة البركان المظلم", "boss_name": "ملك التنانين القرمزي", "boss_hp": 2500, "reward": 950 },
]

func get_hero(hero_id: String) -> Dictionary:
	for h in HEROES:
		if h["id"] == hero_id:
			return h
	return HEROES[0]

func get_weapon(weapon_id: String) -> Dictionary:
	for w in WEAPONS:
		if w["id"] == weapon_id:
			return w
	return WEAPONS[0]
