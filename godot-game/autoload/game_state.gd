extends Node

signal profile_changed(profile: Dictionary)

var profile: Dictionary = {}
var last_mission_result: Dictionary = {}
var _profile_store: Node = null

func _ready() -> void:
	if _profile_store == null:
		_profile_store = get_node_or_null("/root/ProfileStore")
	if profile.is_empty() and _profile_store != null:
		load_profile()

func set_profile_store(store: Node) -> void:
	_profile_store = store

func load_profile() -> Dictionary:
	if _profile_store == null:
		push_error("GameState requires a ProfileStore before loading.")
		profile = {}
		return profile

	profile = _profile_store.load_profile()
	return profile

func ensure_profile() -> Dictionary:
	if profile.is_empty():
		load_profile()
	return profile

func get_coins() -> int:
	ensure_profile()
	return int(profile.get("coins", 0))

func get_level() -> int:
	ensure_profile()
	return int(profile.get("level", 1))

func get_inventory_count(item_id: String) -> int:
	ensure_profile()
	if not profile.has("inventory") or typeof(profile.inventory) != TYPE_DICTIONARY:
		return 0
	return int(profile.inventory.get(item_id, 0))

func is_mission_completed(mission_id: String) -> bool:
	ensure_profile()
	if not profile.has("mission_progress") or typeof(profile.mission_progress) != TYPE_DICTIONARY:
		return false
	return bool(profile.mission_progress.get(mission_id, false))

func award_mission(reward: Dictionary) -> void:
	if profile.is_empty():
		load_profile()
	if profile.is_empty():
		return

	profile["coins"] = int(profile.get("coins", 0)) + int(reward.get("coins", 0))
	profile["experience"] = int(profile.get("experience", 0)) + int(reward.get("experience", 0))

	if not profile.has("inventory") or typeof(profile.inventory) != TYPE_DICTIONARY:
		profile["inventory"] = {}

	var reward_items: Dictionary = reward.get("items", {})
	for item_id in reward_items:
		var current_count := int(profile.inventory.get(item_id, 0))
		profile.inventory[item_id] = current_count + int(reward_items[item_id])

	_profile_store.save_profile(profile)
	profile_changed.emit(profile)

func save_current_profile() -> void:
	if _profile_store == null:
		return
	_profile_store.save_profile(profile)
	profile_changed.emit(profile)

func sign_in_today() -> bool:
	ensure_profile()
	if profile.is_empty():
		return false
	_ensure_daily()
	var today := Time.get_date_string_from_system()
	if str(profile.daily.get("last_checkin_date", "")) == today:
		return false
	profile.daily.last_checkin_date = today
	profile.daily.checkin_count = int(profile.daily.get("checkin_count", 0)) + 1
	profile["coins"] = int(profile.get("coins", 0)) + 10
	save_current_profile()
	return true

func get_checkin_count() -> int:
	ensure_profile()
	_ensure_daily()
	return int(profile.daily.get("checkin_count", 0))

func buy_shop_item(item_id: String) -> bool:
	ensure_profile()
	if profile.is_empty():
		return false
	var prices := {
		"mint_cat_scarf": 30,
		"math_star_badge": 20,
	}
	if not prices.has(item_id):
		return false
	var price := int(prices[item_id])
	if get_coins() < price:
		return false
	profile["coins"] = get_coins() - price
	if not profile.has("inventory") or typeof(profile.inventory) != TYPE_DICTIONARY:
		profile["inventory"] = {}
	profile.inventory[item_id] = int(profile.inventory.get(item_id, 0)) + 1
	save_current_profile()
	return true

func play_with_pet(pet_id: String) -> bool:
	ensure_profile()
	if profile.is_empty():
		return false
	if not profile.has("pets") or not profile.pets.has(pet_id):
		return false
	if not profile.pets[pet_id].has("play_count"):
		profile.pets[pet_id]["play_count"] = 0
	profile.pets[pet_id].play_count = int(profile.pets[pet_id].play_count) + 1
	profile["experience"] = int(profile.get("experience", 0)) + 2
	save_current_profile()
	return true

func get_pet_play_count(pet_id: String) -> int:
	ensure_profile()
	if not profile.has("pets") or not profile.pets.has(pet_id):
		return 0
	return int(profile.pets[pet_id].get("play_count", 0))

func set_sound_enabled(enabled: bool) -> void:
	ensure_profile()
	_ensure_settings()
	profile.settings.sound_enabled = enabled
	save_current_profile()

func is_sound_enabled() -> bool:
	ensure_profile()
	_ensure_settings()
	return bool(profile.settings.get("sound_enabled", true))

func toggle_sound_enabled() -> bool:
	var enabled := not is_sound_enabled()
	set_sound_enabled(enabled)
	return enabled

func get_achievement_summary() -> Array:
	ensure_profile()
	return [
		{
			"id": "first_math",
			"name": "速算起航",
			"unlocked": is_mission_completed("math_speed_run_completed"),
			"description": "完成 1 次数学任务",
		},
		{
			"id": "pet_friend",
			"name": "薄荷伙伴",
			"unlocked": get_pet_play_count("mint_cat") > 0,
			"description": "和薄荷玩一次",
		},
		{
			"id": "first_checkin",
			"name": "每日报到",
			"unlocked": get_checkin_count() > 0,
			"description": "完成 1 次签到",
		},
	]

func record_mission_result(result: Dictionary) -> void:
	last_mission_result = result.duplicate(true)

func get_last_mission_result() -> Dictionary:
	return last_mission_result.duplicate(true)

func mark_mission_completed(mission_id: String) -> void:
	if profile.is_empty():
		load_profile()
	if profile.is_empty():
		return
	if not profile.has("mission_progress") or typeof(profile.mission_progress) != TYPE_DICTIONARY:
		profile["mission_progress"] = {}
	profile.mission_progress[mission_id] = true
	_profile_store.save_profile(profile)
	profile_changed.emit(profile)

func equip_pet_item(pet_id: String, item_id: String) -> bool:
	if profile.is_empty():
		load_profile()
	if profile.is_empty():
		return false
	if not profile.has("pets") or not profile.pets.has(pet_id):
		return false
	if not profile.has("inventory") or int(profile.inventory.get(item_id, 0)) <= 0:
		return false
	if item_id != "mint_cat_scarf":
		return false

	profile.pets[pet_id]["equipped_scarf_id"] = item_id
	_profile_store.save_profile(profile)
	profile_changed.emit(profile)
	return true

func _ensure_daily() -> void:
	if not profile.has("daily") or typeof(profile.daily) != TYPE_DICTIONARY:
		profile["daily"] = {
			"last_checkin_date": "",
			"checkin_count": 0,
		}

func _ensure_settings() -> void:
	if not profile.has("settings") or typeof(profile.settings) != TYPE_DICTIONARY:
		profile["settings"] = {
			"sound_enabled": true,
		}
