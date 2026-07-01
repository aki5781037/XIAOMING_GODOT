extends RefCounted

const PANEL_BG := Color(0.06, 0.11, 0.24, 0.78)
const PANEL_BORDER := Color(0.33, 0.68, 1.0, 0.75)
const PRIMARY := Color(1.0, 0.64, 0.12, 1.0)
const PRIMARY_HOVER := Color(1.0, 0.76, 0.24, 1.0)
const SECONDARY := Color(0.16, 0.36, 0.72, 1.0)
const SECONDARY_HOVER := Color(0.22, 0.48, 0.9, 1.0)
const LOCKED := Color(0.23, 0.23, 0.35, 1.0)
const TEXT_LIGHT := Color(1.0, 0.97, 0.87, 1.0)
const TEXT_DARK := Color(0.08, 0.15, 0.32, 1.0)

static func add_panel(parent: Node, node_name: String, position: Vector2, size: Vector2, color := PANEL_BG, border_color := PANEL_BORDER) -> Panel:
	var panel := Panel.new()
	panel.name = node_name
	panel.position = position
	panel.size = size
	panel.add_theme_stylebox_override("panel", make_box(color, border_color, 12, 2))
	parent.add_child(panel)
	return panel

static func style_button(button: Button, variant := "secondary") -> void:
	var normal_color := SECONDARY
	var hover_color := SECONDARY_HOVER
	var text_color := TEXT_LIGHT
	if variant == "primary":
		normal_color = PRIMARY
		hover_color = PRIMARY_HOVER
		text_color = TEXT_DARK
	elif variant == "locked":
		normal_color = LOCKED
		hover_color = LOCKED
	button.add_theme_stylebox_override("normal", make_box(normal_color, Color(1.0, 1.0, 1.0, 0.45), 16, 2))
	button.add_theme_stylebox_override("hover", make_box(hover_color, Color(1.0, 1.0, 1.0, 0.7), 16, 2))
	button.add_theme_stylebox_override("pressed", make_box(normal_color.darkened(0.12), Color(1.0, 1.0, 1.0, 0.8), 16, 2))
	button.add_theme_stylebox_override("disabled", make_box(LOCKED, Color(1.0, 1.0, 1.0, 0.2), 16, 2))
	button.add_theme_color_override("font_color", text_color)
	button.add_theme_color_override("font_hover_color", text_color)
	button.add_theme_color_override("font_pressed_color", text_color)
	button.add_theme_color_override("font_disabled_color", Color(0.78, 0.78, 0.86, 1.0))
	button.add_theme_font_size_override("font_size", 28)

static func style_label(label: Label, font_size := 28, color := TEXT_LIGHT) -> void:
	label.add_theme_color_override("font_color", color)
	label.add_theme_color_override("font_shadow_color", Color(0.0, 0.0, 0.0, 0.72))
	label.add_theme_constant_override("shadow_offset_x", 2)
	label.add_theme_constant_override("shadow_offset_y", 2)
	label.add_theme_font_size_override("font_size", font_size)

static func make_box(color: Color, border_color: Color, radius := 10, border_width := 0) -> StyleBoxFlat:
	var box := StyleBoxFlat.new()
	box.bg_color = color
	box.border_color = border_color
	box.border_width_left = border_width
	box.border_width_top = border_width
	box.border_width_right = border_width
	box.border_width_bottom = border_width
	box.corner_radius_top_left = radius
	box.corner_radius_top_right = radius
	box.corner_radius_bottom_left = radius
	box.corner_radius_bottom_right = radius
	box.content_margin_left = 16
	box.content_margin_top = 10
	box.content_margin_right = 16
	box.content_margin_bottom = 10
	return box
