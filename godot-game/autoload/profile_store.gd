extends Node

var profile_path := "user://xiaoming_profile_v1.json"

func default_profile() -> Dictionary:
	return {
		"schema_version": 1,
		"player_name": "小明",
		"coins": 50,
		"experience": 0,
		"level": 1,
		"active_pet_id": "mint_cat",
		"pets": {
			"mint_cat": {
				"name": "薄荷",
				"equipped_scarf_id": "scarf_default",
				"play_count": 0,
			},
		},
		"inventory": {
			"math_star_badge": 0,
			"mint_cat_scarf": 1,
		},
		"mission_progress": {
			"math_speed_run_completed": false,
		},
		"daily": {
			"last_checkin_date": "",
			"checkin_count": 0,
		},
		"settings": {
			"sound_enabled": true,
		},
	}

func load_profile() -> Dictionary:
	if not FileAccess.file_exists(profile_path):
		return default_profile()

	var file := FileAccess.open(profile_path, FileAccess.READ)
	if file == null:
		return default_profile()

	var parsed: Variant = JSON.parse_string(file.get_as_text())
	if typeof(parsed) != TYPE_DICTIONARY:
		return default_profile()

	return parsed

func save_profile(profile: Dictionary) -> void:
	var file := FileAccess.open(profile_path, FileAccess.WRITE)
	if file == null:
		push_error("Unable to write profile: %s" % profile_path)
		return
	file.store_string(JSON.stringify(profile, "\t"))

func delete_profile() -> void:
	if FileAccess.file_exists(profile_path):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(profile_path))
