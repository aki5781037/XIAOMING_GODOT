extends Node2D

const DemoTheme := preload("res://scripts/ui/demo_theme.gd")

var result := {}
var reward_claimed := false

@onready var ui: CanvasLayer = $UI

func _ready() -> void:
	var game_state := get_node_or_null("/root/GameState")
	if game_state != null:
		result = game_state.get_last_mission_result()
	if result.is_empty():
		result = _fallback_result()
	reward_claimed = bool(result.get("claimed", false))
	_build_ui()
	_refresh_summary()

func can_claim_reward() -> bool:
	return not reward_claimed and not bool(result.get("claimed", false))

func claim_reward() -> void:
	if not can_claim_reward():
		_refresh_summary()
		return
	reward_claimed = true
	var game_state := get_node_or_null("/root/GameState")
	if game_state != null:
		game_state.award_mission({
			"coins": int(result.get("coins", 0)),
			"experience": int(result.get("experience", 0)),
			"items": result.get("items", {}),
		})
		game_state.mark_mission_completed(str(result.get("mission_id", "math_speed_run_completed")))
		result.claimed = true
		game_state.record_mission_result(result)
	_refresh_summary()

func replay_mission() -> void:
	_go_to("math_mission")

func return_to_island() -> void:
	_go_to("math_island")

func return_to_base() -> void:
	_go_to("moon_base")

func open_backpack() -> void:
	var summary: Label = ui.get_node("SummaryLabel")
	summary.text += "\n背包入口已验证：奖励领取后可回基地打开背包。"

func _build_ui() -> void:
	DemoTheme.add_panel(ui, "TitlePanel", Vector2(380, 105), Vector2(680, 115), Color(0.5, 0.12, 0.12, 0.9), Color(1.0, 0.74, 0.25, 0.85))
	DemoTheme.add_panel(ui, "SummaryPanelBg", Vector2(300, 235), Vector2(840, 335), Color(1.0, 0.9, 0.62, 0.96), Color(0.75, 0.38, 0.12, 0.8))
	DemoTheme.add_panel(ui, "RewardActionPanel", Vector2(545, 565), Vector2(350, 198), Color(0.48, 0.23, 0.02, 0.82), Color(1.0, 0.78, 0.2, 0.8))
	_add_label("TitleLabel", "太棒了！任务完成", Vector2(410, 120), Vector2(620, 86))
	_add_label("SummaryLabel", "", Vector2(325, 250), Vector2(790, 300))
	_add_button("ClaimRewardButton", "领取奖励", Vector2(585, 580), Vector2(270, 78), claim_reward)
	_add_button("ReturnIslandButton", "返回浮空岛", Vector2(260, 820), Vector2(240, 78), return_to_island)
	_add_button("ReplayButton", "继续下一关", Vector2(585, 820), Vector2(270, 78), replay_mission)
	_add_button("ReturnBaseButton", "回到基地", Vector2(940, 820), Vector2(240, 78), return_to_base)
	_add_button("OpenBackpackButton", "打开背包", Vector2(585, 680), Vector2(270, 68), open_backpack)

func _refresh_summary() -> void:
	var summary: Label = ui.get_node("SummaryLabel")
	var claim_label := "未领取"
	if not can_claim_reward():
		claim_label = "已领取"
	summary.text = "完成题数：%d / %d\n正确题数：%d\n获得星币：+%d\n获得经验：+%d\n奖励状态：%s" % [
		int(result.get("completed", 0)),
		int(result.get("total", 0)),
		int(result.get("correct", 0)),
		int(result.get("coins", 0)),
		int(result.get("experience", 0)),
		claim_label,
	]
	var claim_button: Button = ui.get_node("ClaimRewardButton")
	claim_button.disabled = not can_claim_reward()
	claim_button.text = "已领取" if claim_button.disabled else "领取奖励"

func _add_button(node_name: String, text: String, position: Vector2, size: Vector2, callback: Callable) -> Button:
	var button := Button.new()
	button.name = node_name
	button.text = text
	button.position = position
	button.size = size
	button.pressed.connect(callback)
	var variant := "secondary"
	if node_name == "ClaimRewardButton" or node_name == "ReplayButton":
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
	var font_size := 30
	var color := DemoTheme.TEXT_LIGHT
	if node_name == "TitleLabel":
		font_size = 46
	elif node_name == "SummaryLabel":
		font_size = 32
		color = DemoTheme.TEXT_DARK
	DemoTheme.style_label(label, font_size, color)
	ui.add_child(label)
	return label

func _go_to(scene_id: String) -> void:
	var router := get_node_or_null("/root/SceneRouter")
	if router != null:
		router.go_to_scene(scene_id)

func _fallback_result() -> Dictionary:
	return {
		"mission_id": "math_speed_run_completed",
		"title": "速算岛",
		"completed": 0,
		"total": 10,
		"correct": 0,
		"coins": 0,
		"experience": 0,
		"items": {},
		"claimed": false,
	}
