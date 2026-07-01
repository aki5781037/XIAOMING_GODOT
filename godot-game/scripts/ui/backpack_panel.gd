extends Control

var _game_state: Node = null
var _item_catalog: Node = null

func set_dependencies(game_state: Node, item_catalog: Node) -> void:
	_game_state = game_state
	_item_catalog = item_catalog

func get_visible_inventory_items() -> Array:
	if _game_state == null or _item_catalog == null:
		return []
	if _game_state.profile.is_empty():
		_game_state.load_profile()
	if not _game_state.profile.has("inventory"):
		return []

	var visible: Array = []
	for item_id in _game_state.profile.inventory.keys():
		var quantity := int(_game_state.profile.inventory[item_id])
		if quantity <= 0:
			continue
		var item: Dictionary = _item_catalog.get_item(item_id)
		if item.is_empty():
			continue
		var entry := item.duplicate(true)
		entry["quantity"] = quantity
		visible.append(entry)
	return visible

func equip_mint_cat_scarf() -> bool:
	if _game_state == null:
		return false
	return _game_state.equip_pet_item("mint_cat", "mint_cat_scarf")
