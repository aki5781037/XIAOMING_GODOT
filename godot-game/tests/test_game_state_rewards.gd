extends SceneTree

const TEST_PROFILE_PATH := "user://test_xiaoming_rewards_v1.json"

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	var store_script := load("res://autoload/profile_store.gd")
	var state_script := load("res://autoload/game_state.gd")
	if store_script == null:
		push_error("Expected res://autoload/profile_store.gd to exist.")
		quit(1)
		return
	if state_script == null:
		push_error("Expected res://autoload/game_state.gd to exist.")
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

	game_state.award_mission({
		"coins": 20,
		"experience": 10,
		"items": {
			"math_star_badge": 1
		}
	})

	var profile: Dictionary = game_state.profile
	_assert_equal(profile.coins, 70, "coins after reward")
	_assert_equal(profile.experience, 10, "experience after reward")
	_assert_equal(profile.inventory.math_star_badge, 1, "badge after reward")
	_assert_equal(profile.inventory.mint_cat_scarf, 1, "scarf remains")

	var reloaded: Dictionary = store.load_profile()
	_assert_equal(reloaded.coins, 70, "reward persisted coins")
	_assert_equal(reloaded.inventory.math_star_badge, 1, "reward persisted badge")

	game_state.queue_free()
	store.delete_profile()
	store.queue_free()
	print("test_game_state_rewards: PASS")
	quit(0)

func _assert_equal(actual: Variant, expected: Variant, label: String) -> void:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
