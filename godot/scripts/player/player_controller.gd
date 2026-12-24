extends CharacterBody2D
## تحكم البطل: حركة باللمس/الكيبورد، هجوم، مهارة/دحرجة (مع شقلبة خاصة لسيزن أكروبات)

signal hp_changed(current: int, maximum: int)
signal attacked(weapon: Dictionary, aim_dir: Vector2)

var hero: Dictionary
var style_id: String = "rural"
var max_hp: int = 125
var hp: int = 125
var atk_damage: int = 22
var move_speed: float = 225.0
var aim_dir: Vector2 = Vector2.RIGHT

var touch_move_vec: Vector2 = Vector2.ZERO
var _atk_cd: float = 0.0
var _dash_cd: float = 0.0
var _dash_timer: float = 0.0
var _dash_dir: Vector2 = Vector2.RIGHT

func _ready() -> void:
	refresh_stats()

func refresh_stats() -> void:
	hero = GameData.get_hero(SaveManager.data["selected_hero"])
	style_id = SaveManager.data["selected_style"]
	var weapon: Dictionary = GameData.get_weapon(SaveManager.data["equipped_weapon"])
	var lv: int = int(SaveManager.data["level"])
	max_hp = int(hero["hp"]) + (lv - 1) * 14 + int(SaveManager.data["armor_lv"]) * 22
	hp = max_hp
	atk_damage = int(hero["atk"]) + int(weapon["dmg"]) + (lv - 1) * 4 + int(SaveManager.data["charm_lv"]) * 8
	move_speed = float(hero["speed"]) + int(SaveManager.data["boots_lv"]) * 14.0
	emit_signal("hp_changed", hp, max_hp)

func _physics_process(delta: float) -> void:
	_atk_cd = max(0.0, _atk_cd - delta)
	_dash_cd = max(0.0, _dash_cd - delta)

	if _dash_timer > 0.0:
		_dash_timer -= delta
		velocity = _dash_dir * (640.0 if hero.get("acrobat", false) else 540.0)
		move_and_slide()
		return

	var input_vec := touch_move_vec
	if input_vec.length() < 0.05:
		input_vec = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")

	if input_vec.length() > 0.05:
		aim_dir = input_vec.normalized()
	velocity = input_vec.limit_length(1.0) * move_speed
	move_and_slide()

func trigger_attack() -> void:
	if _atk_cd > 0.0:
		return
	var weapon: Dictionary = GameData.get_weapon(SaveManager.data["equipped_weapon"])
	_atk_cd = float(weapon["cd"])
	emit_signal("attacked", weapon, aim_dir)

func trigger_dash() -> void:
	if _dash_cd > 0.0:
		return
	_dash_dir = aim_dir
	_dash_timer = 0.24 if hero.get("acrobat", false) else 0.20
	_dash_cd = max(0.85, float(hero["dash_cd"]) - int(SaveManager.data["boots_lv"]) * 0.12)

func take_damage(raw_dmg: int) -> void:
	var reduction: float = min(0.45, int(SaveManager.data["armor_lv"]) * 0.06)
	var real_dmg: int = max(2, int(round(raw_dmg * (1.0 - reduction))))
	hp = max(0, hp - real_dmg)
	emit_signal("hp_changed", hp, max_hp)
