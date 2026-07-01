extends SceneTree

const TEST_PROFILE_PATH := "user://test_xiaoming_pet_equipment_v1.json"

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	var store_script := load("res://autoload/profile_store.gd")
	var state_script := load("res://autoload/game_state.gd")
	if store_script == null or state_script == null:
		push_error("Expected profile and game state scripts to exist.")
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
	if not game_state.has_method("equip_pet_item"):
		push_error("Expected GameState.equip_pet_item() to exist.")
		quit(1)
		return

	var equipped: bool = game_state.equip_pet_item("mint_cat", "mint_cat_scarf")
	_assert_equal(equipped, true, "equip scarf succeeds")
	_assert_equal(
		game_state.profile.pets.mint_cat.equipped_scarf_id,
		"mint_cat_scarf",
		"scarf saved in active profile"
	)

	var reloaded: Dictionary = store.load_profile()
	_assert_equal(
		reloaded.pets.mint_cat.equipped_scarf_id,
		"mint_cat_scarf",
		"scarf persisted"
	)

	var blocked: bool = game_state.equip_pet_item("mint_cat", "missing_item")
	_assert_equal(blocked, false, "missing inventory item blocked")

	game_state.queue_free()
	store.delete_profile()
	store.queue_free()
	print("test_game_state_pet_equipment: PASS")
	quit(0)

func _assert_equal(actual: Variant, expected: Variant, label: String) -> void:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
