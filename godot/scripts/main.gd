extends Node2D
## نقطة البداية لمشروع Godot 4 — يعرض ملخص البيانات المحملة لبدء البناء خطوة بخطوة

@onready var status_label: Label = $UI/StatusLabel

func _ready() -> void:
	var hero := GameData.get_hero(SaveManager.data["selected_hero"])
	var weapon := GameData.get_weapon(SaveManager.data["equipped_weapon"])
	status_label.text = (
		"البطل المختار: %s (%s)\n" % [hero["name"], GameData.STYLES[SaveManager.data["selected_style"]]["label"]]
		+ "السلاح المُجهّز: %s\n" % weapon["name"]
		+ "عدد الأبطال الجاهزين في GameData: %d\n" % GameData.HEROES.size()
		+ "عدد الأسلحة في المتجر: %d\n" % GameData.WEAPONS.size()
		+ "عدد المراحل والزعماء: %d" % GameData.STAGES.size()
	)
