extends SceneTree

func _init() -> void:
	call_deferred("_run")

func _run() -> void:
	if not _assert_equal(
		ProjectSettings.get_setting("application/run/main_scene"),
		"res://scenes/world/moon_base.tscn",
		"default main scene"
	):
		return
	if not _check_scene(
		"res://scenes/world/moon_base.tscn",
		"MoonBase",
		[
			"FarSpace",
			"BaseAndShip/YellowShip",
			"BaseAndShip/ShipHotspot",
			"CharacterLayer/TaskBoardArt",
			"CharacterLayer/Xiaoming",
			"CharacterLayer/MintCat",
			"UI/PlayerHudPanel",
			"UI/CoinHudPanel",
			"UI/HonorWallPanel",
			"UI/TaskPanelBg",
			"UI/SupplyStationPanel",
			"UI/BottomNavBg",
			"UI/StartExploreButton",
			"UI/BackpackButton",
			"UI/ParentCenterButton",
			"UI/SoundButton",
			"UI/FeaturePanelBg",
			"UI/FeaturePanelTitle",
			"UI/FeaturePanelBody",
			"UI/FeaturePanelPrimaryButton",
			"UI/FeaturePanelCloseButton",
			"UI/BackpackWindow",
			"UI/BackpackWindow/BackpackPanelBg",
			"UI/BackpackWindow/BackpackTitle",
			"UI/BackpackWindow/BackpackCapacityLabel",
			"UI/BackpackWindow/BackpackTab_all",
			"UI/BackpackWindow/BackpackTab_pet_outfit",
			"UI/BackpackWindow/BackpackTab_badge",
			"UI/BackpackWindow/BackpackTab_consumable",
			"UI/BackpackWindow/BackpackSlot0",
			"UI/BackpackWindow/BackpackSlot7",
			"UI/BackpackWindow/BackpackDetail",
			"UI/BackpackWindow/BackpackPrevButton",
			"UI/BackpackWindow/BackpackPageLabel",
			"UI/BackpackWindow/BackpackNextButton",
			"UI/BackpackWindow/BackpackEquipButton",
			"UI/BackpackWindow/BackpackCloseButton",
		],
		"get_ship_target_scene",
		"cockpit"
	):
		return
	if not _check_scene(
		"res://scenes/world/cockpit.tscn",
		"Cockpit",
		[
			"SpaceOutside",
			"Planets/MathPlanet",
			"Planets/MathPlanetHotspot",
			"Planets/PinyinPlanet",
			"UI/PlayerHudPanel",
			"UI/CoinHudPanel",
			"UI/MathPlanetPanel",
			"UI/MissionTipPanel",
			"UI/PinyinPlanetPanel",
			"UI/BottomNavBg",
			"UI/ExploreButton",
			"UI/EnterMathPlanetButton",
			"UI/ReturnBaseButton",
			"UI/PinyinLockedButton",
			"UI/ParentCenterButton",
			"UI/SoundButton",
			"UI/FeaturePanelBg",
			"UI/FeaturePanelTitle",
			"UI/FeaturePanelBody",
			"UI/FeaturePanelPrimaryButton",
			"UI/FeaturePanelCloseButton",
			"UI/BackpackWindow",
			"UI/BackpackWindow/BackpackPanelBg",
			"UI/BackpackWindow/BackpackSlot0",
			"UI/BackpackWindow/BackpackCloseButton",
		],
		"get_math_planet_target_scene",
		"math_island"
	):
		return
	if not _check_scene(
		"res://scenes/world/math_island.tscn",
		"MathIsland",
		["IslandRoot/MainIsland", "IslandRoot/SpeedrunEntrance", "IslandRoot/SpeedrunHotspot", "IslandRoot/LockedPedestalA", "UI/HudPanel", "UI/SpeedrunPanel", "UI/StartSpeedrunButton", "UI/ReturnCockpitButton"],
		"get_speedrun_target_scene",
		"math_mission"
	):
		return
	print("test_world_scenes: PASS")
	quit(0)

func _check_scene(path: String, expected_name: String, required_nodes: Array, method_name: String, expected_target: String) -> bool:
	var packed: PackedScene = load(path)
	if packed == null:
		push_error("Expected scene to load: %s" % path)
		quit(1)
		return false
	var scene := packed.instantiate()
	get_root().add_child(scene)
	if not _assert_equal(scene.name, expected_name, "%s root name" % expected_name):
		return false
	for node_path in required_nodes:
		if scene.get_node_or_null(node_path) == null:
			push_error("%s missing required node: %s" % [expected_name, node_path])
			quit(1)
			return false
	if not scene.has_method(method_name):
		push_error("%s missing method: %s" % [expected_name, method_name])
		quit(1)
		return false
	if not _assert_equal(scene.call(method_name), expected_target, "%s target" % method_name):
		return false
	scene.queue_free()
	return true

func _assert_equal(actual: Variant, expected: Variant, label: String) -> bool:
	if actual != expected:
		push_error("%s expected %s but got %s" % [label, str(expected), str(actual)])
		quit(1)
		return false
	return true
