extends SceneTree

const TEST_PROFILE_PATH := "user://test_xiaoming_backpack_window_v1.json"

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	var store_script := load("res://autoload/profile_store.gd")
	var state_script := load("res://autoload/game_state.gd")
	var window_script := load("res://scripts/ui/backpack_window.gd")
	if store_script == null or state_script == null or window_script == null:
		push_error("Expected profile, game state, and backpack window scripts to exist.")
		quit(1)
		return

	var store := Node.new()
	store.set_script(store_script)
	store.profile_path = TEST_PROFILE_PATH
	get_root().add_child(store)
	store.delete_profile()
	store.save_profile(store.default_profile())

	var game_state := Node.new()
	game_state.set_script(state_script)
	game_state.set_profile_store(store)
	get_root().add_child(game_state)
	game_state.load_profile()

	var window := Control.new()
	window.set_script(window_script)
	get_root().add_child(window)
	window.open_window(game_state)

	window.select_item("mint_cat_scarf")
	var first_text: String = window.get_node("BackpackSlot0").text
	window.select_item("mint_cat_scarf")
	var second_text: String = window.get_node("BackpackSlot0").text
	_assert_equal(first_text, second_text, "reselecting item does not duplicate marker")
	_assert_equal(second_text.begins_with("▶ "), true, "selected marker appears once")
	_assert_equal(second_text.contains("▶ ▶"), false, "selected marker is not duplicated")

	window.queue_free()
	game_state.queue_free()
	store.delete_profile()
	store.queue_free()
	print("test_backpack_window: PASS")
	quit(0)

func _assert_equal(actual: Variant, expected: Variant, label: String) -> void:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
