extends Node

const SCENE_PATHS := {
	"moon_base": "res://scenes/world/moon_base.tscn",
	"cockpit": "res://scenes/world/cockpit.tscn",
	"math_island": "res://scenes/world/math_island.tscn",
	"math_mission": "res://scenes/missions/math_mission.tscn",
	"mission_result": "res://scenes/missions/mission_result.tscn",
}

func get_scene_path(scene_id: String) -> String:
	return SCENE_PATHS.get(scene_id, "")

func go_to_scene(scene_id: String) -> Error:
	var path := get_scene_path(scene_id)
	if path.is_empty():
		push_error("Unknown scene id: %s" % scene_id)
		return ERR_DOES_NOT_EXIST
	return get_tree().change_scene_to_file(path)
