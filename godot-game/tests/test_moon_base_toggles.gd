extends SceneTree

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	var packed: PackedScene = load("res://scenes/world/moon_base.tscn")
	if packed == null:
		push_error("Expected moon base scene to load.")
		quit(1)
		return
	var scene := packed.instantiate()
	get_root().add_child(scene)

	scene.open_achievements()
	_assert_equal(scene.get_node("UI/FeaturePanelBg").visible, true, "achievements opens")
	scene.open_achievements()
	_assert_equal(scene.get_node("UI/FeaturePanelBg").visible, false, "achievements toggles closed")

	scene.open_settings()
	_assert_equal(scene.get_node("UI/FeaturePanelBg").visible, true, "settings opens")
	scene.open_settings()
	_assert_equal(scene.get_node("UI/FeaturePanelBg").visible, false, "settings toggles closed")

	scene.open_backpack()
	_assert_equal(scene.get_node("UI/BackpackWindow").visible, true, "backpack opens")
	scene.open_backpack()
	_assert_equal(scene.get_node("UI/BackpackWindow").visible, false, "backpack toggles closed")

	scene.queue_free()
	print("test_moon_base_toggles: PASS")
	quit(0)

func _assert_equal(actual: Variant, expected: Variant, label: String) -> void:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
