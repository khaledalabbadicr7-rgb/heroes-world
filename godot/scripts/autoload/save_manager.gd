extends Node
## حفظ وتحميل بيانات اللاعب محلياً (user://save.json)

const SAVE_PATH := "user://heroes_world_save.json"

var data := {
	"coins": 140,
	"xp": 0,
	"level": 1,
	"selected_hero": "lucy",
	"selected_style": "rural",
	"owned_weapons": ["wood_blade"],
	"equipped_weapon": "wood_blade",
	"potions": 2,
	"armor_lv": 0,
	"boots_lv": 0,
	"charm_lv": 0,
	"unlocked_stage": 1,
}

func _ready() -> void:
	load_game()

func save_game() -> void:
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file:
		file.store_string(JSON.stringify(data, "\t"))

func load_game() -> void:
	if not FileAccess.file_exists(SAVE_PATH):
		return
	var file := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if file:
		var parsed = JSON.parse_string(file.get_as_text())
		if typeof(parsed) == TYPE_DICTIONARY:
			for k in parsed.keys():
				data[k] = parsed[k]

func add_coins(amount: int) -> void:
	data["coins"] = int(data["coins"]) + amount
	save_game()

func buy_weapon(weapon_id: String) -> bool:
	var w: Dictionary = GameData.get_weapon(weapon_id)
	if weapon_id in data["owned_weapons"]:
		data["equipped_weapon"] = weapon_id
		save_game()
		return true
	if int(data["coins"]) < int(w["price"]):
		return false
	data["coins"] = int(data["coins"]) - int(w["price"])
	data["owned_weapons"].append(weapon_id)
	data["equipped_weapon"] = weapon_id
	save_game()
	return true
