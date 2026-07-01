extends Control

const DemoTheme := preload("res://scripts/ui/demo_theme.gd")
const ItemCatalog := preload("res://data/item_catalog.gd")

const CATEGORIES := {
	"all": "全部",
	"pet_outfit": "装扮",
	"badge": "徽章",
	"consumable": "道具",
}
const SLOT_COUNT := 8

var item_catalog := ItemCatalog.new()
var game_state: Node = null
var category := "all"
var page := 0
var selected_item_id := ""

func _ready() -> void:
	_build_ui()
	hide_window()

func set_game_state(next_game_state: Node) -> void:
	game_state = next_game_state

func open_window(next_game_state: Node, next_category := "all") -> void:
	set_game_state(next_game_state)
	category = next_category
	page = 0
	selected_item_id = ""
	visible = true
	_set_children_visible(true)
	_refresh_grid()

func hide_window() -> void:
	visible = false
	_set_children_visible(false)

func get_items_for_category(next_category: String) -> Array:
	if game_state == null:
		return []
	var items: Array = []
	for item_id in item_catalog.get_all_items().keys():
		var item: Dictionary = item_catalog.get_item(item_id)
		if next_category != "all" and str(item.get("category", "")) != next_category:
			continue
		var quantity: int = game_state.get_inventory_count(item_id)
		if quantity <= 0:
			continue
		var entry := item.duplicate(true)
		entry["quantity"] = quantity
		items.append(entry)
	return items

func show_category(next_category: String) -> void:
	category = next_category
	page = 0
	selected_item_id = ""
	_refresh_grid()

func select_item(item_id: String) -> void:
	selected_item_id = item_id
	var item: Dictionary = item_catalog.get_item(item_id)
	var count := 0
	if game_state != null:
		count = game_state.get_inventory_count(item_id)
	var detail: Label = get_node("BackpackDetail")
	detail.text = "%s\n分类：%s\n数量：%d" % [
		item.get("name", item_id),
		CATEGORIES.get(str(item.get("category", "")), "其他"),
		count,
	]
	var equip_button: Button = get_node("BackpackEquipButton")
	equip_button.disabled = item_id != "mint_cat_scarf"
	equip_button.text = "给薄荷装备" if not equip_button.disabled else "不可装备"
	_update_slot_selection()

func equip_selected_item() -> void:
	if game_state == null:
		return
	if selected_item_id != "mint_cat_scarf":
		return
	var equipped: bool = game_state.equip_pet_item("mint_cat", selected_item_id)
	var detail: Label = get_node("BackpackDetail")
	detail.text = "装备成功！薄荷戴上了围巾。" if equipped else "没有可装备的围巾。"

func previous_page() -> void:
	page = max(0, page - 1)
	selected_item_id = ""
	_refresh_grid()

func next_page() -> void:
	page += 1
	selected_item_id = ""
	_refresh_grid()

func _refresh_grid() -> void:
	var items: Array = get_items_for_category(category)
	var total_pages: int = max(1, ceili(float(items.size()) / float(SLOT_COUNT)))
	page = clampi(page, 0, total_pages - 1)
	var page_start := page * SLOT_COUNT
	var title: Label = get_node("BackpackTitle")
	title.text = "背包 · %s" % CATEGORIES.get(category, "全部")
	var capacity: Label = get_node("BackpackCapacityLabel")
	capacity.text = "容量：%d / %d" % [items.size(), SLOT_COUNT * total_pages]
	var page_label: Label = get_node("BackpackPageLabel")
	page_label.text = "%d / %d" % [page + 1, total_pages]
	var prev_button: Button = get_node("BackpackPrevButton")
	var next_button: Button = get_node("BackpackNextButton")
	prev_button.disabled = page <= 0
	next_button.disabled = page >= total_pages - 1
	var detail: Label = get_node("BackpackDetail")
	detail.text = "选择一个格子查看详情。"
	var equip_button: Button = get_node("BackpackEquipButton")
	equip_button.disabled = true
	equip_button.text = "装备"
	for category_id in CATEGORIES.keys():
		var tab: Button = get_node("BackpackTab_%s" % category_id)
		tab.text = CATEGORIES[category_id]
		tab.disabled = category_id == category
	for index in range(SLOT_COUNT):
		var slot: Button = get_node("BackpackSlot%d" % index)
		for connection in slot.pressed.get_connections():
			slot.pressed.disconnect(connection.callable)
		var item_index := page_start + index
		if item_index < items.size():
			var entry: Dictionary = items[item_index]
			slot.text = _format_slot_text(entry)
			slot.disabled = false
			slot.pressed.connect(select_item.bind(str(entry.id)))
		else:
			slot.text = "空"
			slot.disabled = true

func _update_slot_selection() -> void:
	var items: Array = get_items_for_category(category)
	var page_start := page * SLOT_COUNT
	for index in range(SLOT_COUNT):
		var slot: Button = get_node("BackpackSlot%d" % index)
		var item_index := page_start + index
		if item_index < items.size() and str(items[item_index].id) == selected_item_id:
			slot.text = _format_slot_text(items[item_index])
		elif item_index < items.size():
			slot.text = _format_slot_text(items[item_index])

func _format_slot_text(entry: Dictionary) -> String:
	var prefix := "▶ " if str(entry.id) == selected_item_id else ""
	return "%s%s\nx%d" % [prefix, entry.name, int(entry.quantity)]

func _set_children_visible(next_visible: bool) -> void:
	for child in get_children():
		if child is CanvasItem:
			child.visible = next_visible

func _build_ui() -> void:
	DemoTheme.add_panel(self, "BackpackPanelBg", Vector2.ZERO, Vector2(505, 520), Color(0.04, 0.08, 0.18, 0.94), Color(0.35, 0.78, 1.0, 0.78))
	_add_label("BackpackTitle", "", Vector2(25, 18), Vector2(300, 42))
	_add_label("BackpackCapacityLabel", "", Vector2(225, 22), Vector2(140, 36))
	_add_button("BackpackCloseButton", "关闭", Vector2(375, 14), Vector2(105, 50), hide_window)
	var tab_x := 25
	for category_id in CATEGORIES.keys():
		_add_button("BackpackTab_%s" % category_id, CATEGORIES[category_id], Vector2(tab_x, 75), Vector2(105, 48), show_category.bind(category_id))
		tab_x += 112
	for index in range(SLOT_COUNT):
		var col := index % 4
		var row := index / 4
		_add_button("BackpackSlot%d" % index, "空", Vector2(25 + col * 112, 140 + row * 105), Vector2(100, 92), Callable())
	_add_label("BackpackDetail", "", Vector2(25, 360), Vector2(300, 100))
	_add_button("BackpackPrevButton", "上一页", Vector2(25, 465), Vector2(105, 44), previous_page)
	_add_label("BackpackPageLabel", "", Vector2(145, 468), Vector2(85, 36))
	_add_button("BackpackNextButton", "下一页", Vector2(245, 465), Vector2(105, 44), next_page)
	_add_button("BackpackEquipButton", "装备", Vector2(345, 375), Vector2(130, 62), equip_selected_item)

func _add_button(node_name: String, text: String, button_position: Vector2, button_size: Vector2, callback: Callable) -> Button:
	var button := Button.new()
	button.name = node_name
	button.text = text
	button.position = button_position
	button.size = button_size
	if callback.is_valid():
		button.pressed.connect(callback)
	DemoTheme.style_button(button, "secondary")
	add_child(button)
	return button

func _add_label(node_name: String, text: String, label_position: Vector2, label_size: Vector2) -> Label:
	var label := Label.new()
	label.name = node_name
	label.text = text
	label.position = label_position
	label.size = label_size
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	DemoTheme.style_label(label, 24)
	add_child(label)
	return label
