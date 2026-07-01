extends SceneTree

const TEST_PROFILE_PATH := "user://test_xiaoming_backpack_panel_v1.json"

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	var store_script := load("res://autoload/profile_store.gd")
	var state_script := load("res://autoload/game_state.gd")
	var catalog_script := load("res://data/item_catalog.gd")
	var panel_script := load("res://scripts/ui/backpack_panel.gd")
	if store_script == null or state_script == null or catalog_script == null or panel_script == null:
		push_error("Expected profile, game state, item catalog, and backpack panel scripts to exist.")
		quit(1)
		return

	var store := Node.new()
	store.set_script(store_script)
	store.profile_path = TEST_PROFILE_PATH
	get_root().add_child(store)
	store.delete_profile()
	var profile: Dictionary = store.default_profile()
	profile.inventory.math_star_badge = 0
	profile.inventory.mint_cat_scarf = 1
	store.save_profile(profile)

	var game_state := Node.new()
	game_state.set_script(state_script)
	game_state.set_profile_store(store)
	get_root().add_child(game_state)
	game_state.load_profile()

	var catalog := Node.new()
	catalog.set_script(catalog_script)
	get_root().add_child(catalog)

	var panel := Control.new()
	panel.set_script(panel_script)
	panel.set_dependencies(game_state, catalog)
	get_root().add_child(panel)

	var items: Array = panel.get_visible_inventory_items()
	_assert_equal(items.size(), 1, "visible inventory count")
	_assert_equal(items[0].id, "mint_cat_scarf", "visible scarf id")
	_assert_equal(items[0].quantity, 1, "visible scarf quantity")

	var equipped: bool = panel.equip_mint_cat_scarf()
	_assert_equal(equipped, true, "panel equips scarf")
	_assert_equal(
		game_state.profile.pets.mint_cat.equipped_scarf_id,
		"mint_cat_scarf",
		"panel equip updates profile"
	)

	panel.queue_free()
	catalog.queue_free()
	game_state.queue_free()
	store.delete_profile()
	store.queue_free()
	print("test_backpack_panel: PASS")
	quit(0)

func _assert_equal(actual: Variant, expected: Variant, label: String) -> void:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
