extends SceneTree

const TEST_PROFILE_PATH := "user://test_xiaoming_features_v1.json"

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	var store_script := load("res://autoload/profile_store.gd")
	var state_script := load("res://autoload/game_state.gd")
	if store_script == null or state_script == null:
		push_error("Expected profile store and game state scripts to exist.")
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

	_assert_equal(game_state.sign_in_today(), true, "first checkin succeeds")
	_assert_equal(game_state.get_coins(), 60, "checkin adds coins")
	_assert_equal(game_state.sign_in_today(), false, "second same-day checkin fails")
	_assert_equal(game_state.get_coins(), 60, "duplicate checkin does not add coins")

	_assert_equal(game_state.buy_shop_item("mint_cat_scarf"), true, "shop buys scarf")
	_assert_equal(game_state.get_coins(), 30, "shop subtracts coins")
	_assert_equal(game_state.get_inventory_count("mint_cat_scarf"), 2, "shop adds scarf")

	_assert_equal(game_state.play_with_pet("mint_cat"), true, "pet play succeeds")
	_assert_equal(game_state.get_pet_play_count("mint_cat"), 1, "pet play count")

	_assert_equal(game_state.is_sound_enabled(), true, "sound defaults on")
	_assert_equal(game_state.toggle_sound_enabled(), false, "sound toggles off")
	_assert_equal(game_state.is_sound_enabled(), false, "sound remains off")

	var achievements: Array = game_state.get_achievement_summary()
	_assert_equal(achievements.size(), 3, "achievement summary count")
	_assert_equal(achievements[1].unlocked, true, "pet achievement unlocked")
	_assert_equal(achievements[2].unlocked, true, "checkin achievement unlocked")

	game_state.queue_free()
	store.delete_profile()
	store.queue_free()
	print("test_game_state_features: PASS")
	quit(0)

func _assert_equal(actual: Variant, expected: Variant, label: String) -> void:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
