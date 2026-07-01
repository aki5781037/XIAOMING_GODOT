extends SceneTree

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	var script := load("res://autoload/scene_router.gd")
	if script == null:
		push_error("Expected res://autoload/scene_router.gd to exist.")
		quit(1)
		return

	var router := Node.new()
	router.set_script(script)
	get_root().add_child(router)

	_assert_equal(
		router.get_scene_path("moon_base"),
		"res://scenes/world/moon_base.tscn",
		"moon_base route"
	)
	_assert_equal(
		router.get_scene_path("cockpit"),
		"res://scenes/world/cockpit.tscn",
		"cockpit route"
	)
	_assert_equal(
		router.get_scene_path("missing"),
		"",
		"unknown route"
	)

	router.queue_free()
	print("test_scene_router: PASS")
	quit(0)

func _assert_equal(actual: Variant, expected: Variant, label: String) -> void:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
