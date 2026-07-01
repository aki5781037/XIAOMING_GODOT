extends SceneTree

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	var script := load("res://data/item_catalog.gd")
	if script == null:
		push_error("Expected res://data/item_catalog.gd to exist.")
		quit(1)
		return

	var catalog := Node.new()
	catalog.set_script(script)
	get_root().add_child(catalog)

	var badge: Dictionary = catalog.get_item("math_star_badge")
	_assert_equal(badge.id, "math_star_badge", "badge id")
	_assert_equal(badge.name, "速算星章", "badge name")
	_assert_equal(badge.category, "badge", "badge category")
	_assert_equal(badge.equip_slot, "", "badge equip slot")
	_assert_equal(badge.icon, "res://assets/items/math_star_badge_v1.png", "badge icon")
	_assert_equal(FileAccess.file_exists(badge.icon), true, "badge icon exists")

	var scarf: Dictionary = catalog.get_item("mint_cat_scarf")
	_assert_equal(scarf.id, "mint_cat_scarf", "scarf id")
	_assert_equal(scarf.name, "薄荷彗星围巾", "scarf name")
	_assert_equal(scarf.category, "pet_outfit", "scarf category")
	_assert_equal(scarf.equip_slot, "scarf", "scarf equip slot")
	_assert_equal(scarf.icon, "res://assets/items/mint_comet_scarf_icon_v1.png", "scarf icon")
	_assert_equal(FileAccess.file_exists(scarf.icon), true, "scarf icon exists")
	_assert_equal(catalog.has_item("missing_item"), false, "missing item")

	catalog.queue_free()
	print("test_item_catalog: PASS")
	quit(0)

func _assert_equal(actual: Variant, expected: Variant, label: String) -> void:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
