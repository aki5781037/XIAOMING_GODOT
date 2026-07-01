extends Node2D

const DemoTheme := preload("res://scripts/ui/demo_theme.gd")

const QUESTIONS := [
	{"prompt": "23 + 17 = ?", "options": [30, 38, 40, 36], "answer": 40},
	{"prompt": "12 + 8 = ?", "options": [18, 20, 22, 24], "answer": 20},
	{"prompt": "35 - 9 = ?", "options": [24, 26, 28, 30], "answer": 26},
	{"prompt": "14 + 16 = ?", "options": [28, 29, 30, 31], "answer": 30},
	{"prompt": "50 - 20 = ?", "options": [20, 25, 30, 35], "answer": 30},
	{"prompt": "7 + 9 = ?", "options": [14, 15, 16, 18], "answer": 16},
	{"prompt": "41 - 11 = ?", "options": [28, 29, 30, 31], "answer": 30},
	{"prompt": "6 + 13 = ?", "options": [17, 18, 19, 20], "answer": 19},
	{"prompt": "32 - 12 = ?", "options": [18, 20, 22, 24], "answer": 20},
	{"prompt": "15 + 25 = ?", "options": [35, 38, 40, 45], "answer": 40},
]

var current_index := 0
var correct_count := 0
var answered_count := 0

@onready var ui: CanvasLayer = $UI

func _ready() -> void:
	_build_ui()
	show_question()

func get_result_target_scene() -> String:
	return "mission_result"

func get_current_question() -> Dictionary:
	return QUESTIONS[current_index].duplicate(true)

func answer_current(selected_value: int) -> bool:
	var question := get_current_question()
	var is_correct := selected_value == int(question.answer)
	answered_count += 1
	if is_correct:
		correct_count += 1
	current_index += 1
	if current_index >= QUESTIONS.size():
		finish_mission()
	else:
		show_question()
	return is_correct

func skip_current() -> void:
	answer_current(-99999)

func finish_mission() -> void:
	var result := {
		"mission_id": "math_speed_run_completed",
		"title": "速算岛",
		"completed": answered_count,
		"total": QUESTIONS.size(),
		"correct": correct_count,
		"coins": correct_count * 2,
		"experience": correct_count * 3,
		"items": {"math_star_badge": 1} if correct_count >= 8 else {},
		"claimed": false,
	}
	var game_state := get_node_or_null("/root/GameState")
	if game_state != null:
		game_state.record_mission_result(result)
	var router := get_node_or_null("/root/SceneRouter")
	if router != null:
		router.go_to_scene(get_result_target_scene())

func show_question() -> void:
	if ui == null or current_index >= QUESTIONS.size():
		return
	var question := get_current_question()
	var progress_label: Label = ui.get_node("ProgressLabel")
	var prompt_label: Label = ui.get_node("PromptLabel")
	progress_label.text = "%d / %d" % [current_index + 1, QUESTIONS.size()]
	prompt_label.text = question.prompt
	var options: Array = question.options
	for index in range(options.size()):
		var button: Button = ui.get_node("OptionButton%d" % index)
		button.text = "%s    %s" % [char(65 + index), str(options[index])]
		var callbacks := button.pressed.get_connections()
		for connection in callbacks:
			button.pressed.disconnect(connection.callable)
		button.pressed.connect(answer_current.bind(int(options[index])))

func _build_ui() -> void:
	DemoTheme.add_panel(ui, "TopBarPanel", Vector2(20, 18), Vector2(1400, 82), Color(0.05, 0.09, 0.2, 0.86))
	DemoTheme.add_panel(ui, "TipPanelBg", Vector2(36, 200), Vector2(300, 245))
	DemoTheme.add_panel(ui, "RewardPanelBg", Vector2(1104, 200), Vector2(300, 245), Color(0.11, 0.08, 0.16, 0.82), Color(1.0, 0.74, 0.25, 0.75))
	DemoTheme.add_panel(ui, "QuestionPanel", Vector2(350, 190), Vector2(740, 180), Color(0.94, 0.9, 0.78, 0.95), Color(0.42, 0.72, 1.0, 0.85))
	DemoTheme.add_panel(ui, "FeedbackPanel", Vector2(460, 724), Vector2(520, 78), Color(0.05, 0.1, 0.2, 0.8))
	_add_button("BackButton", "返回浮空岛", Vector2(32, 28), Vector2(190, 64), _return_to_island)
	_add_label("TitleLabel", "速算岛 · 关卡 1", Vector2(250, 30), Vector2(320, 54))
	_add_label("ProgressLabel", "1 / 10", Vector2(630, 30), Vector2(180, 54))
	_add_label("CoinLabel", "星币 50", Vector2(1160, 30), Vector2(180, 54))
	_add_label("TipPanel", "小贴士\n先算十位，再算个位。\n做完 10 题进入结算页。", Vector2(48, 220), Vector2(270, 210))
	_add_label("RewardPanel", "连击奖励\n每答对 1 题 +2 星币\n8 题以上得星章", Vector2(1120, 220), Vector2(270, 210))
	_add_label("PromptLabel", "", Vector2(360, 210), Vector2(720, 140))
	_add_button("OptionButton0", "", Vector2(380, 470), Vector2(300, 92), Callable())
	_add_button("OptionButton1", "", Vector2(760, 470), Vector2(300, 92), Callable())
	_add_button("OptionButton2", "", Vector2(380, 600), Vector2(300, 92), Callable())
	_add_button("OptionButton3", "", Vector2(760, 600), Vector2(300, 92), Callable())
	_add_button("HintButton", "提示", Vector2(455, 825), Vector2(160, 70), _show_hint)
	_add_button("ExplainButton", "查看解析", Vector2(640, 825), Vector2(190, 70), _show_explain)
	_add_button("SkipButton", "跳过本题", Vector2(855, 825), Vector2(190, 70), skip_current)
	_add_label("FeedbackLabel", "", Vector2(480, 735), Vector2(480, 56))

func _add_button(node_name: String, text: String, position: Vector2, size: Vector2, callback: Callable) -> Button:
	var button := Button.new()
	button.name = node_name
	button.text = text
	button.position = position
	button.size = size
	if callback.is_valid():
		button.pressed.connect(callback)
	var variant := "secondary"
	if node_name.begins_with("OptionButton"):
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
	var color := DemoTheme.TEXT_LIGHT
	if node_name == "PromptLabel":
		font_size = 56
		color = DemoTheme.TEXT_DARK
	elif node_name == "TitleLabel" or node_name == "ProgressLabel":
		font_size = 30
	DemoTheme.style_label(label, font_size, color)
	ui.add_child(label)
	return label

func _show_hint() -> void:
	var feedback: Label = ui.get_node("FeedbackLabel")
	feedback.text = "提示：先把十位相加，再处理个位。"

func _show_explain() -> void:
	var feedback: Label = ui.get_node("FeedbackLabel")
	feedback.text = "解析会在正式题库接入后显示详细步骤。"

func _return_to_island() -> void:
	var router := get_node_or_null("/root/SceneRouter")
	if router != null:
		router.go_to_scene("math_island")
