extends Node2D

const DemoTheme := preload("res://scripts/ui/demo_theme.gd")
const BackpackWindow := preload("res://scripts/ui/backpack_window.gd")

@onready var ui: CanvasLayer = $UI
var backpack_window: Control = null
var active_feature_panel_title := ""

func _ready() -> void:
	_build_ui()
	var math_hotspot := get_node_or_null("Planets/MathPlanetHotspot")
	if math_hotspot != null:
		math_hotspot.input_event.connect(_on_math_planet_hotspot_input)

func get_math_planet_target_scene() -> String:
	return "math_island"

func get_return_target_scene() -> String:
	return "moon_base"

func enter_math_planet() -> void:
	var router := get_node_or_null("/root/SceneRouter")
	if router != null:
		router.go_to_scene(get_math_planet_target_scene())

func return_to_base() -> void:
	var router := get_node_or_null("/root/SceneRouter")
	if router != null:
		router.go_to_scene(get_return_target_scene())

func open_backpack() -> void:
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
	_toggle_feature_panel("宠物", "薄荷正在副驾驶。\n互动次数：%d\n互动可获得少量经验。" % play_count, "和薄荷玩一次", play_with_mint_cat)

func play_with_mint_cat() -> void:
	var game_state := get_node_or_null("/root/GameState")
	if game_state == null:
		return
	game_state.play_with_pet("mint_cat")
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

func open_parent_center() -> void:
	_toggle_feature_panel("家长中心", "今日学习概览\n推荐任务：加减法乐园\n星球进度：可查看\n消费记录：本地测试", "知道了", _hide_feature_panel)

func _build_ui() -> void:
	DemoTheme.add_panel(ui, "PlayerHudPanel", Vector2(24, 18), Vector2(500, 82), Color(0.08, 0.1, 0.26, 0.86))
	DemoTheme.add_panel(ui, "CoinHudPanel", Vector2(610, 20), Vector2(240, 76), Color(0.12, 0.11, 0.34, 0.9), Color(1.0, 0.78, 0.25, 0.8))
	DemoTheme.add_panel(ui, "MathPlanetPanel", Vector2(245, 430), Vector2(340, 145), Color(0.04, 0.15, 0.34, 0.84), Color(0.25, 0.75, 1.0, 0.85))
	DemoTheme.add_panel(ui, "MissionTipPanel", Vector2(555, 440), Vector2(330, 205), Color(0.04, 0.15, 0.28, 0.9), Color(0.35, 0.82, 1.0, 0.85))
	DemoTheme.add_panel(ui, "PinyinPlanetPanel", Vector2(860, 430), Vector2(340, 145), Color(0.24, 0.12, 0.05, 0.84), Color(1.0, 0.6, 0.28, 0.8))
	DemoTheme.add_panel(ui, "BottomNavBg", Vector2(50, 890), Vector2(1340, 116), Color(0.06, 0.1, 0.22, 0.72))
	DemoTheme.add_panel(ui, "ExploreGlow", Vector2(545, 812), Vector2(350, 112), Color(1.0, 0.68, 0.08, 0.22), Color(1.0, 0.9, 0.35, 0.75))
	_add_label("AvatarBadge", "小明", Vector2(54, 34), Vector2(120, 54))
	_add_label("PlayerHud", "Lv.1\n经验进度  ▰▰▱▱▱", Vector2(165, 29), Vector2(340, 62))
	_add_label("CoinHud", "★  50  +", Vector2(650, 35), Vector2(175, 52))
	_add_button("ParentCenterButton", "家长中心", Vector2(1095, 28), Vector2(185, 64), open_parent_center)
	_add_button("SoundButton", "声音", Vector2(1300, 28), Vector2(105, 64), open_settings)
	_add_label("MathPlanetLabel", "数学星球\n★ 18/30\n今日任务 2/3", Vector2(270, 450), Vector2(290, 110))
	_add_label("PinyinPlanetLabel", "拼音星球\n★ 15/30\n今日任务 1/3", Vector2(885, 450), Vector2(290, 110))
	_add_label("MissionTip", "推荐任务\n加减法乐园\n简单 · 10 题\n奖励：★20  EXP15", Vector2(585, 462), Vector2(270, 165))
	_add_button("ReturnBaseButton", "⌂ 返回基地", Vector2(72, 804), Vector2(210, 70), return_to_base)
	_add_button("ExploreButton", "出发探索  🚀", Vector2(585, 830), Vector2(270, 82), enter_math_planet)
	_add_button("EnterMathPlanetButton", "进入数学星球", Vector2(275, 665), Vector2(260, 72), enter_math_planet)
	_add_button("PinyinLockedButton", "新星球 即将开放", Vector2(895, 665), Vector2(270, 72), _show_locked_message.bind("拼音星球会在数学任务闭环稳定后开放。"))
	_add_button("DailyCheckinButton", "✓\n每日签到", Vector2(88, 910), Vector2(130, 82), open_checkin)
	_add_button("AchievementButton", "🏆\n成就", Vector2(245, 910), Vector2(120, 82), open_achievements)
	_add_button("BackpackButton", "🎒\n背包", Vector2(392, 910), Vector2(120, 82), open_backpack)
	_add_button("PetButton", "🐾\n宠物", Vector2(940, 910), Vector2(120, 82), open_pet)
	_add_button("ShopButton", "🏪\n商店", Vector2(1087, 910), Vector2(120, 82), open_shop)
	_add_button("SettingsButton", "⚙\n设置", Vector2(1234, 910), Vector2(120, 82), open_settings)
	DemoTheme.add_panel(ui, "FeaturePanelBg", Vector2(980, 645), Vector2(390, 230), Color(0.05, 0.09, 0.2, 0.92), Color(0.7, 0.82, 1.0, 0.75)).visible = false
	_add_label("FeaturePanelTitle", "", Vector2(1005, 660), Vector2(340, 42)).visible = false
	_add_label("FeaturePanelBody", "", Vector2(1005, 710), Vector2(340, 90)).visible = false
	_add_button("FeaturePanelPrimaryButton", "知道了", Vector2(1005, 810), Vector2(170, 52), _hide_feature_panel).visible = false
	_add_button("FeaturePanelCloseButton", "关闭", Vector2(1195, 810), Vector2(140, 52), _hide_feature_panel).visible = false
	backpack_window = BackpackWindow.new()
	backpack_window.name = "BackpackWindow"
	backpack_window.position = Vector2(885, 360)
	ui.add_child(backpack_window)

func _add_button(node_name: String, text: String, position: Vector2, size: Vector2, callback: Callable) -> Button:
	var button := Button.new()
	button.name = node_name
	button.text = text
	button.position = position
	button.size = size
	button.pressed.connect(callback)
	var variant := "secondary"
	if node_name == "ExploreButton" or node_name == "EnterMathPlanetButton":
		variant = "primary"
	elif node_name == "PinyinLockedButton" or node_name == "ParentCenterButton" or node_name == "SoundButton":
		variant = "locked"
	DemoTheme.style_button(button, variant)
	ui.add_child(button)
	return button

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
	elif node_name.ends_with("Label"):
		font_size = 28
	DemoTheme.style_label(label, font_size)
	ui.add_child(label)
	return label

func _show_locked_message(message := "拼音星球会在数学任务闭环稳定后开放。") -> void:
	var tip := ui.get_node_or_null("MissionTip")
	if tip != null:
		tip.text = message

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

func _on_math_planet_hotspot_input(_viewport: Node, event: InputEvent, _shape_idx: int) -> void:
	if event is InputEventMouseButton and event.pressed:
		enter_math_planet()
