extends Node

const ITEMS := {
	"math_star_badge": {
		"id": "math_star_badge",
		"name": "速算星章",
		"category": "badge",
		"equip_slot": "",
		"icon": "res://assets/items/math_star_badge_v1.png",
	},
	"mint_cat_scarf": {
		"id": "mint_cat_scarf",
		"name": "薄荷彗星围巾",
		"category": "pet_outfit",
		"equip_slot": "scarf",
		"icon": "res://assets/items/mint_comet_scarf_icon_v1.png",
	},
}

func get_item(item_id: String) -> Dictionary:
	return ITEMS.get(item_id, {})

func has_item(item_id: String) -> bool:
	return ITEMS.has(item_id)

func get_all_items() -> Dictionary:
	return ITEMS.duplicate(true)
