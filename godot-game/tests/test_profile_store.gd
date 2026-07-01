extends SceneTree

const TEST_PROFILE_PATH := "user://test_xiaoming_profile_store_v1.json"

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	var script := load("res://autoload/profile_store.gd")
	if script == null:
		push_error("Expected res://autoload/profile_store.gd to exist.")
		quit(1)
		return

	var store := Node.new()
	store.set_script(script)
	store.profile_path = TEST_PROFILE_PATH
	get_root().add_child(store)
	store.delete_profile()

	var profile: Dictionary = store.default_profile()
	_assert_equal(profile.schema_version, 1, "schema version")
	_assert_equal(profile.player_name, "小明", "player name")
	_assert_equal(profile.coins, 50, "starting coins")
	_assert_equal(profile.experience, 0, "starting experience")
	_assert_equal(profile.active_pet_id, "mint_cat", "active pet")
	_assert_equal(profile.pets.mint_cat.name, "薄荷", "mint cat name")
	_assert_equal(profile.pets.mint_cat.equipped_scarf_id, "scarf_default", "default scarf")
	_assert_equal(profile.inventory.math_star_badge, 0, "starting badge count")
	_assert_equal(profile.inventory.mint_cat_scarf, 1, "starting scarf count")
	_assert_equal(profile.mission_progress.math_speed_run_completed, false, "mission progress")

	profile.coins = 77
	store.save_profile(profile)
	var loaded: Dictionary = store.load_profile()
	_assert_equal(loaded.coins, 77, "saved coins reload")

	store.delete_profile()
	var fallback: Dictionary = store.load_profile()
	_assert_equal(fallback.coins, 50, "missing profile falls back to default")

	store.queue_free()
	print("test_profile_store: PASS")
	quit(0)

func _assert_equal(actual: Variant, expected: Variant, label: String) -> void:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
