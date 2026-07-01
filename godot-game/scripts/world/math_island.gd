extends Node2D

const DemoTheme := preload("res://scripts/ui/demo_theme.gd")

@onready var ui: CanvasLayer = $UI

func _ready() -> void:
	_build_ui()
	var speedrun_hotspot := get_node_or_null("IslandRoot/SpeedrunHotspot")
	if speedrun_hotspot != null:
		speedrun_hotspot.input_event.connect(_on_speedrun_hotspot_input)

func get_speedrun_target_scene() -> String:
	return "math_mission"

func get_return_target_scene() -> String:
	return "cockpit"

func enter_speedrun() -> void:
	var router := get_node_or_null("/root/SceneRouter")
	if router != null:
		router.go_to_scene(get_speedrun_target_scene())

func return_to_cockpit() -> void:
	var router := get_node_or_null("/root/SceneRouter")
	if router != null:
		router.go_to_scene(get_return_target_scene())

func _build_ui() -> void:
	DemoTheme.add_panel(ui, "HudPanel", Vector2(24, 18), Vector2(430, 70))
	DemoTheme.add_panel(ui, "TaskPanelBg", Vector2(36, 155), Vector2(360, 195))
	DemoTheme.add_panel(ui, "SpeedrunPanel", Vector2(545, 220), Vector2(350, 112), Color(0.06, 0.16, 0.3, 0.82), Color(0.35, 0.85, 1.0, 0.8))
	DemoTheme.add_panel(ui, "MissionDetailBg", Vector2(410, 675), Vector2(620, 112))
	_add_label("PlayerHud", "数学星球        星币: 50", Vector2(36, 24), Vector2(420, 56))
	_add_label("TaskPanel", "今日任务\n完成 1 次数学任务\n完成后返回结果页领奖励", Vector2(48, 170), Vector2(330, 160))
	_add_label("SpeedrunLabel", "1 速算岛\n10 题加减法", Vector2(565, 235), Vector2(310, 85))
	_add_label("LockedLabelA", "2 加减法岛\n下一版开放", Vector2(315, 425), Vector2(240, 80))
	_add_label("LockedLabelB", "3 乘除法岛\n下一版开放", Vector2(920, 425), Vector2(250, 80))
	_add_button("ReturnCockpitButton", "返回驾驶舱", Vector2(36, 850), Vector2(210, 70), return_to_cockpit)
	_add_button("StartSpeedrunButton", "开始速算任务", Vector2(560, 780), Vector2(320, 86), enter_speedrun)
	_add_button("MissionDetailButton", "任务详情", Vector2(48, 345), Vector2(180, 60), _show_mission_detail)
	_add_label("MissionDetail", "速算岛：连续完成 10 道题。\n答完进入结果页，领取星币、经验和星章。", Vector2(430, 690), Vector2(580, 80)).visible = false

func _add_button(node_name: String, text: String, position: Vector2, size: Vector2, callback: Callable) -> Button:
	var button := Button.new()
	button.name = node_name
	button.text = text
	button.position = position
	button.size = size
	button.pressed.connect(callback)
	var variant := "secondary"
	if node_name == "StartSpeedrunButton":
		variant = "primary"
	DemoTheme.style_button(button, variant)
	ui.add_child(button)
	return button

func _add_label(node_name: String, text: String, position: Vector2, size: Vector2) -> Label:
	var label := Label.new()
	label.name = node_name
	label.text = text
	label.position = position
	label.size = size
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	var font_size := 26
	if node_name == "PlayerHud":
		font_size = 30
	elif node_name == "SpeedrunLabel":
		font_size = 30
	DemoTheme.style_label(label, font_size)
	ui.add_child(label)
	return label

func _show_mission_detail() -> void:
	var detail := ui.get_node_or_null("MissionDetail")
	if detail != null:
		detail.visible = not detail.visible

func _on_speedrun_hotspot_input(_viewport: Node, event: InputEvent, _shape_idx: int) -> void:
	if event is InputEventMouseButton and event.pressed:
		enter_speedrun()
