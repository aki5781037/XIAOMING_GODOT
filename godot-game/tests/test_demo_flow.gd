extends SceneTree

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	if not _check_scene_path("math_mission", "res://scenes/missions/math_mission.tscn"):
		return
	if not _check_scene_path("mission_result", "res://scenes/missions/mission_result.tscn"):
		return
	if not _check_math_mission():
		return
	if not _check_result_scene():
		return
	if not _check_result_claim_guard():
		return
	print("test_demo_flow: PASS")
	quit(0)

func _check_scene_path(scene_id: String, expected_path: String) -> bool:
	var router := get_root().get_node_or_null("SceneRouter")
	if router == null:
		push_error("Expected SceneRouter autoload.")
		quit(1)
		return false
	if not _assert_equal(router.get_scene_path(scene_id), expected_path, "%s route" % scene_id):
		return false
	return true

func _check_math_mission() -> bool:
	var packed: PackedScene = load("res://scenes/missions/math_mission.tscn")
	if packed == null:
		push_error("Expected math mission scene to load.")
		quit(1)
		return false
	var scene := packed.instantiate()
	get_root().add_child(scene)
	for node_path in [
		"UI/BackButton",
		"UI/TopBarPanel",
		"UI/QuestionPanel",
		"UI/ProgressLabel",
		"UI/PromptLabel",
		"UI/OptionButton0",
		"UI/OptionButton1",
		"UI/OptionButton2",
		"UI/OptionButton3",
		"UI/HintButton",
		"UI/SkipButton",
	]:
		if scene.get_node_or_null(node_path) == null:
			push_error("MathMission missing node: %s" % node_path)
			quit(1)
			return false
	var question: Dictionary = scene.get_current_question()
	if not _assert_equal(question.prompt, "23 + 17 = ?", "first math question"):
		return false
	var correct: bool = scene.answer_current(40)
	if not _assert_equal(correct, true, "answer_current returns true"):
		return false
	if not _assert_equal(scene.correct_count, 1, "correct count after answer"):
		return false
	if not _assert_equal(scene.current_index, 1, "current index after answer"):
		return false
	scene.queue_free()
	return true

func _check_result_scene() -> bool:
	var packed: PackedScene = load("res://scenes/missions/mission_result.tscn")
	if packed == null:
		push_error("Expected mission result scene to load.")
		quit(1)
		return false
	var scene := packed.instantiate()
	get_root().add_child(scene)
	for node_path in [
		"UI/SummaryLabel",
		"UI/TitlePanel",
		"UI/SummaryPanelBg",
		"UI/ClaimRewardButton",
		"UI/ReturnIslandButton",
		"UI/ReplayButton",
		"UI/ReturnBaseButton",
		"UI/OpenBackpackButton",
	]:
		if scene.get_node_or_null(node_path) == null:
			push_error("MissionResult missing node: %s" % node_path)
			quit(1)
			return false
	scene.queue_free()
	return true

func _check_result_claim_guard() -> bool:
	var packed: PackedScene = load("res://scenes/missions/mission_result.tscn")
	var scene := packed.instantiate()
	get_root().add_child(scene)
	scene.result = {
		"mission_id": "math_speed_run_completed",
		"title": "速算岛",
		"completed": 10,
		"total": 10,
		"correct": 10,
		"coins": 20,
		"experience": 30,
		"items": {"math_star_badge": 1},
		"claimed": true,
	}
	scene.reward_claimed = false
	if not _assert_equal(scene.can_claim_reward(), false, "claimed result cannot claim again"):
		return false
	scene.queue_free()
	return true

func _assert_equal(actual: Variant, expected: Variant, label: String) -> bool:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
		return false
	return true
