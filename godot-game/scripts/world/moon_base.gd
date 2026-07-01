extends Node2D

const DemoTheme := preload("res://scripts/ui/demo_theme.gd")
const BackpackWindow := preload("res://scripts/ui/backpack_window.gd")

const TexCoinHud := preload("res://assets/ui/moon_base/切图 1.png")
const TexSound := preload("res://assets/ui/moon_base/切图 2.png")
const TexParentCenter := preload("res://assets/ui/moon_base/切图 3.png")
const TexHonorWall := preload("res://assets/ui/moon_base/切图 4.png")
const TexTaskPanel := preload("res://assets/ui/moon_base/切图 5.png")
const TexSupplyStation := preload("res://assets/ui/moon_base/切图 6.png")
const TexStartExplore := preload("res://assets/ui/moon_base/切图 7.png")
const TexCheckin := preload("res://assets/ui/moon_base/切图 8.png")
const TexAchievement := preload("res://assets/ui/moon_base/切图 9.png")
const TexBackpack := preload("res://assets/ui/moon_base/切图 10.png")
const TexPet := preload("res://assets/ui/moon_base/切图 11.png")
const TexShop := preload("res://assets/ui/moon_base/切图 12.png")
const TexSettings := preload("res://assets/ui/moon_base/切图 13.png")

@onready var ui: CanvasLayer = $UI
var backpack_window: Control = null
var active_feature_panel_title := ""

func _ready() -> void:
	_build_ui()
	_refresh_profile_ui()
	var ship_hotspot := get_node_or_null("BaseAndShip/ShipHotspot")
	if ship_hotspot != null:
		ship_hotspot.input_event.connect(_on_ship_hotspot_input)

func get_ship_target_scene() -> String:
	return "cockpit"

func enter_ship() -> void:
	var router := get_node_or_null("/root/SceneRouter")
	if router != null:
		router.go_to_scene(get_ship_target_scene())

func open_backpack() -> void:
	_refresh_profile_ui()
	if backpack_window != null and backpack_window.visible:
		backpack_window.hide_window()
		return
	_hide_feature_panel()
	if backpack_window != null:
		backpack_window.open_window(get_node_or_null("/root/GameState"))

func open_checkin() -> void:
	var game_state := get_node_or_null("/root/GameState")
	var message := "今日签到奖励：星币 +10"
	if game_state != null and game_state.get_checkin_count() > 0:
		message += "\n累计签到：%d 天" % game_state.get_checkin_count()
	_toggle_feature_panel("签到", message, "领取今日奖励", claim_daily_checkin)

func claim_daily_checkin() -> void:
	var game_state := get_node_or_null("/root/GameState")
	if game_state == null:
		return
	var claimed: bool = game_state.sign_in_today()
	_refresh_profile_ui()
	if claimed:
		_show_feature_panel("签到", "签到成功！\n星币 +10\n累计签到：%d 天" % game_state.get_checkin_count(), "知道了", _hide_feature_panel)
	else:
		_show_feature_panel("签到", "今天已经签到过了。\n累计签到：%d 天" % game_state.get_checkin_count(), "知道了", _hide_feature_panel)

func open_achievements() -> void:
	var game_state := get_node_or_null("/root/GameState")
	var lines := ["成就"]
	if game_state != null:
		for achievement in game_state.get_achievement_summary():
			var mark := "✓" if bool(achievement.unlocked) else "□"
			lines.append("%s %s：%s" % [mark, achievement.name, achievement.description])
	_toggle_feature_panel("成就", "\n".join(lines), "知道了", _hide_feature_panel)

func open_pet() -> void:
	var game_state := get_node_or_null("/root/GameState")
	var play_count := 0
	if game_state != null:
		play_count = game_state.get_pet_play_count("mint_cat")
	_toggle_feature_panel("宠物", "薄荷正在基地等你。\n互动次数：%d\n互动可获得少量经验。" % play_count, "和薄荷玩一次", play_with_mint_cat)

func play_with_mint_cat() -> void:
	var game_state := get_node_or_null("/root/GameState")
	if game_state == null:
		return
	game_state.play_with_pet("mint_cat")
	_refresh_profile_ui()
	_show_feature_panel("宠物", "薄荷很开心！\n经验 +2\n互动次数：%d" % game_state.get_pet_play_count("mint_cat"), "再玩一次", play_with_mint_cat)

func open_shop() -> void:
	var game_state := get_node_or_null("/root/GameState")
	var coins := 0
	if game_state != null:
		coins = game_state.get_coins()
	_toggle_feature_panel("商店", "当前星币：%d\n薄荷彗星围巾：30 星币\n数学星章：20 星币" % coins, "购买围巾", buy_shop_scarf)

func buy_shop_scarf() -> void:
	var game_state := get_node_or_null("/root/GameState")
	if game_state == null:
		return
	var bought: bool = game_state.buy_shop_item("mint_cat_scarf")
	_refresh_profile_ui()
	var message := "购买成功！\n薄荷彗星围巾 +1" if bought else "星币不足，先去完成任务或签到。"
	_show_feature_panel("商店", "%s\n当前星币：%d" % [message, game_state.get_coins()], "继续购买", buy_shop_scarf)

func open_settings() -> void:
	var game_state := get_node_or_null("/root/GameState")
	var sound_text := "开启"
	if game_state != null and not game_state.is_sound_enabled():
		sound_text = "关闭"
	_toggle_feature_panel("设置", "声音：%s\n画面：默认\n语言：中文" % sound_text, "切换声音", toggle_sound)

func toggle_sound() -> void:
	var game_state := get_node_or_null("/root/GameState")
	if game_state == null:
		return
	var enabled: bool = game_state.toggle_sound_enabled()
	_show_feature_panel("设置", "声音：%s\n画面：默认\n语言：中文" % ("开启" if enabled else "关闭"), "切换声音", toggle_sound)

func _build_ui() -> void:
	DemoTheme.add_panel(ui, "PlayerHudPanel", Vector2(28, 24), Vector2(500, 82), Color(0.08, 0.1, 0.26, 0.86))
	_add_texture_rect("CoinHudPanel", TexCoinHud, Vector2(1142, 24), Vector2(0.56, 0.56))
	_add_texture_rect("HonorWallPanel", TexHonorWall, Vector2(45, 205), Vector2(0.45, 0.45))
	_add_texture_rect("TaskPanelBg", TexTaskPanel, Vector2(58, 426), Vector2(0.46, 0.46))
	_add_texture_rect("SupplyStationPanel", TexSupplyStation, Vector2(1570, 390), Vector2(0.28, 0.28))
	DemoTheme.add_panel(ui, "BottomNavBg", Vector2(55, 760), Vector2(1714, 108), Color(0.05, 0.08, 0.18, 0.68))
	_add_texture_rect("StartExploreGlow", TexStartExplore, Vector2(705, 744), Vector2(0.51, 0.51))
	_add_label("AvatarBadge", "小明", Vector2(58, 44), Vector2(120, 54))
	_add_label("PlayerHud", "", Vector2(168, 36), Vector2(340, 62))
	_add_label("CoinHud", "", Vector2(1192, 41), Vector2(175, 52)).visible = false
	_add_texture_button("ParentCenterButton", TexParentCenter, Vector2(1450, 26), Vector2(0.49, 0.49), open_parent_center)
	_add_texture_button("SoundButton", TexSound, Vector2(1700, 25), Vector2(0.52, 0.52), open_settings)
	_add_label("HonorWallLabel", "", Vector2(72, 236), Vector2(205, 110)).visible = false
	_add_label("TaskPanel", "", Vector2(82, 461), Vector2(230, 130)).visible = false
	_add_label("SupplyStationLabel", "", Vector2(1608, 460), Vector2(174, 150)).visible = false
	_add_label("ShipHint", "", Vector2(1240, 336), Vector2(250, 54)).visible = false
	_add_button("ShipButton", "", Vector2(1240, 632), Vector2(190, 64), enter_ship).visible = false
	_add_texture_button("StartExploreButton", TexStartExplore, Vector2(705, 744), Vector2(0.51, 0.51), enter_ship)
	_add_texture_button("DailyCheckinButton", TexCheckin, Vector2(105, 758), Vector2(0.36, 0.36), open_checkin)
	_add_texture_button("AchievementButton", TexAchievement, Vector2(253, 758), Vector2(0.36, 0.36), open_achievements)
	_add_texture_button("BackpackButton", TexBackpack, Vector2(400, 758), Vector2(0.36, 0.36), open_backpack)
	_add_texture_button("PetButton", TexPet, Vector2(1292, 758), Vector2(0.36, 0.36), open_pet)
	_add_texture_button("ShopButton", TexShop, Vector2(1440, 758), Vector2(0.36, 0.36), open_shop)
	_add_texture_button("SettingsButton", TexSettings, Vector2(1588, 758), Vector2(0.36, 0.36), open_settings)
	_add_label("DailyCheckinText", "签到", Vector2(129, 835), Vector2(70, 26))
	_add_label("AchievementText", "成就", Vector2(277, 835), Vector2(70, 26))
	_add_label("BackpackText", "背包", Vector2(424, 835), Vector2(70, 26))
	_add_label("PetText", "宠物", Vector2(1316, 835), Vector2(70, 26))
	_add_label("ShopText", "商店", Vector2(1464, 835), Vector2(70, 26))
	_add_label("SettingsText", "设置", Vector2(1612, 835), Vector2(70, 26))
	DemoTheme.add_panel(ui, "FeaturePanelBg", Vector2(1370, 558), Vector2(390, 230), Color(0.05, 0.09, 0.2, 0.92), Color(0.7, 0.82, 1.0, 0.75)).visible = false
	_add_label("FeaturePanelTitle", "", Vector2(1395, 573), Vector2(340, 42)).visible = false
	_add_label("FeaturePanelBody", "", Vector2(1395, 623), Vector2(340, 90)).visible = false
	_add_button("FeaturePanelPrimaryButton", "知道了", Vector2(1395, 723), Vector2(170, 52), _hide_feature_panel).visible = false
	_add_button("FeaturePanelCloseButton", "关闭", Vector2(1585, 723), Vector2(140, 52), _hide_feature_panel).visible = false
	backpack_window = BackpackWindow.new()
	backpack_window.name = "BackpackWindow"
	backpack_window.position = Vector2(1230, 310)
	ui.add_child(backpack_window)
	_add_label("PlaceholderToast", "", Vector2(697, 690), Vector2(430, 52)).visible = false
	_make_reference_hotspots_transparent()

func _refresh_profile_ui() -> void:
	var game_state := get_node_or_null("/root/GameState")
	var coins := 50
	var level := 1
	var scarf_count := 1
	var badge_count := 0
	var math_done := false
	if game_state != null:
		coins = game_state.get_coins()
		level = game_state.get_level()
		scarf_count = game_state.get_inventory_count("mint_cat_scarf")
		badge_count = game_state.get_inventory_count("math_star_badge")
		math_done = game_state.is_mission_completed("math_speed_run_completed")
	var hud: Label = ui.get_node("PlayerHud")
	hud.text = "Lv.%d\n经验进度  ▰▰▱▱▱" % level
	var coin_hud: Label = ui.get_node("CoinHud")
	coin_hud.text = "★  %d  +" % coins
	if math_done:
		var task_panel: Label = ui.get_node("TaskPanel")
		task_panel.text = "今日任务\n✓ 完成一次数学任务\n□ 和薄荷玩一次\n□ 打开背包看看奖励"

func _add_button(node_name: String, text: String, position: Vector2, size: Vector2, callback: Callable) -> Button:
	var button := Button.new()
	button.name = node_name
	button.text = text
	button.position = position
	button.size = size
	if callback.is_valid():
		button.pressed.connect(callback)
	var variant := "secondary"
	if node_name == "StartExploreButton":
		variant = "primary"
	elif node_name == "SoundButton" or node_name == "ParentCenterButton":
		variant = "locked"
	DemoTheme.style_button(button, variant)
	ui.add_child(button)
	return button

func _add_texture_button(node_name: String, texture: Texture2D, position: Vector2, scale: Vector2, callback: Callable) -> TextureButton:
	var button := TextureButton.new()
	button.name = node_name
	button.texture_normal = texture
	button.texture_hover = texture
	button.texture_pressed = texture
	button.position = position
	button.scale = scale
	button.ignore_texture_size = false
	if callback.is_valid():
		button.pressed.connect(callback)
	ui.add_child(button)
	return button

func _add_texture_rect(node_name: String, texture: Texture2D, position: Vector2, scale: Vector2) -> TextureRect:
	var rect := TextureRect.new()
	rect.name = node_name
	rect.texture = texture
	rect.position = position
	rect.scale = scale
	rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui.add_child(rect)
	return rect

func _add_label(node_name: String, text: String, position: Vector2, size: Vector2) -> Label:
	var label := Label.new()
	label.name = node_name
	label.text = text
	label.position = position
	label.size = size
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	var font_size := 26
	if node_name == "AvatarBadge" or node_name == "PlayerHud" or node_name == "CoinHud":
		font_size = 30
	elif node_name == "TaskPanel" or node_name == "HonorWallLabel" or node_name == "SupplyStationLabel":
		font_size = 24
	DemoTheme.style_label(label, font_size)
	ui.add_child(label)
	return label

func _make_reference_hotspots_transparent() -> void:
	var transparent_nodes := [
		"PlayerHudPanel",
		"CoinHudPanel",
		"HonorWallPanel",
		"TaskPanelBg",
		"SupplyStationPanel",
		"BottomNavBg",
		"StartExploreGlow",
		"AvatarBadge",
		"PlayerHud",
		"CoinHud",
		"ParentCenterButton",
		"SoundButton",
		"HonorWallLabel",
		"TaskPanel",
		"SupplyStationLabel",
		"ShipHint",
		"ShipButton",
		"StartExploreButton",
		"DailyCheckinButton",
		"AchievementButton",
		"BackpackButton",
		"PetButton",
		"ShopButton",
		"SettingsButton",
		"DailyCheckinText",
		"AchievementText",
		"BackpackText",
		"PetText",
		"ShopText",
		"SettingsText",
		"PlaceholderToast",
	]
	for node_name in transparent_nodes:
		var node := ui.get_node_or_null(node_name)
		if node is CanvasItem:
			(node as CanvasItem).modulate.a = 0.0

func _show_placeholder(message: String) -> void:
	var toast := ui.get_node_or_null("PlaceholderToast")
	if toast != null:
		toast.text = message
		toast.visible = true

func open_parent_center() -> void:
	_toggle_feature_panel("家长中心", "今日学习概览\n数学任务：可查看\n星币消费：本地测试\n时长限制：后续接入", "知道了", _hide_feature_panel)

func _toggle_feature_panel(title: String, body: String, primary_text: String, primary_callback: Callable) -> void:
	var bg := ui.get_node_or_null("FeaturePanelBg")
	if bg != null and bg.visible and active_feature_panel_title == title:
		_hide_feature_panel()
		return
	_show_feature_panel(title, body, primary_text, primary_callback)

func _show_feature_panel(title: String, body: String, primary_text: String, primary_callback: Callable) -> void:
	if backpack_window != null:
		backpack_window.hide_window()
	active_feature_panel_title = title
	var bg := ui.get_node("FeaturePanelBg")
	var title_label: Label = ui.get_node("FeaturePanelTitle")
	var body_label: Label = ui.get_node("FeaturePanelBody")
	var primary: Button = ui.get_node("FeaturePanelPrimaryButton")
	var close: Button = ui.get_node("FeaturePanelCloseButton")
	bg.visible = true
	title_label.visible = true
	body_label.visible = true
	primary.visible = true
	close.visible = true
	title_label.text = title
	body_label.text = body
	primary.text = primary_text
	for connection in primary.pressed.get_connections():
		primary.pressed.disconnect(connection.callable)
	primary.pressed.connect(primary_callback)

func _hide_feature_panel() -> void:
	active_feature_panel_title = ""
	for node_name in ["FeaturePanelBg", "FeaturePanelTitle", "FeaturePanelBody", "FeaturePanelPrimaryButton", "FeaturePanelCloseButton"]:
		var node := ui.get_node_or_null(node_name)
		if node != null:
			node.visible = false

func _on_ship_hotspot_input(_viewport: Node, event: InputEvent, _shape_idx: int) -> void:
	if event is InputEventMouseButton and event.pressed:
		enter_ship()
