# 小明乐园 Godot 素材契约 v1

> 所有运行时图片位于 `godot-game/assets/`。原始未去背渲染稿保留在项目根目录的 `generated-source-renders/`，Godot 场景不得直接引用这些原图。

## 引擎约束

- 逻辑画布：1440×1024，16:10。
- 世界场景：`Node2D` + `Parallax2D` / `ParallaxBackground`。
- 固定 HUD、背包、任务面板：`CanvasLayer`。
- 角色和世界道具：`Sprite2D`。
- 交互热点：独立 `Area2D` 与 `CollisionShape2D`，不依赖图片透明边缘。
- 光源方向：当前所有独立物体默认参考左上方柔和主光；替换新图时保持一致。
- 透明资产：已从生成图的棋盘背景自动清理，正式版请人工检查白边与发光边缘。

## 资产表

| Asset ID | 文件 | 输出尺寸(px) | 锚点 | 场景层 | 可交互 | 备注 |
| --- | --- | ---: | --- | --- | --- | --- |
| `moon_base_background` | `world/moon_base/moon_base_background_v1.png` | 1586×992 | top-left | FarSpace + MoonGround | 否 | 完整背景层；不透明。后续建议拆分星空、远景月面、前景月岩三层以形成更明显的视差。 |
| `moon_base_dome` | `world/moon_base/base_dome_v1.png` | 1379×796 | bottom-center | BaseAndShip | 否 | 透明切图；可作为中央偏后基地建筑。建议再配置独立投影节点。 |
| `ship_yellow_idle` | `world/moon_base/ship_yellow_idle_v1.png` | 1281×887 | bottom-center | BaseAndShip | 是 | 透明切图；主入口。Godot 中另建 ShipHotspot Area2D，不要直接依赖图片边缘点击。 |
| `ship_pad_blue` | `world/moon_base/ship_pad_blue_v1.png` | 1137×816 | center | BaseAndShip | 否 | 透明切图；飞船放在其上方，停泊坪 Z-index 低于飞船。 |
| `task_board` | `world/moon_base/task_board_v1.png` | 1052×1337 | bottom-center | BaseAndShip | 是 | 透明切图；中央紫色空白区域可在 Godot 使用 Control 覆盖动态任务文字。 |
| `xiaoming_idle` | `characters/xiaoming/xiaoming_idle_v1.png` | 527×1271 | bottom-center | CharacterLayer | 否 | 透明切图；第一期为静态 Sprite2D。后续需要独立 idle/walk/cheer 动作帧。 |
| `mint_cat_idle` | `pets/mint_cat/mint_cat_idle_v1.png` | 763×985 | bottom-center | CharacterLayer | 否 | 透明切图；当前为无围巾版本。围巾装备暂仅有背包图标，后续需生成或绘制同尺寸穿戴版/叠层围巾。 |
| `math_star_badge` | `items/math_star_badge_v1.png` | 921×957 | center | CanvasLayer / Backpack | 否 | 透明切图；背包与结算奖励可直接使用。 |
| `mint_comet_scarf_icon` | `items/mint_comet_scarf_icon_v1.png` | 904×991 | center | CanvasLayer / Backpack | 否 | 透明切图；这是背包图标，不能直接叠在猫身上作为装备贴图。 |

## 推荐节点放置

```text
MoonBase (Node2D)
  FarSpace (Sprite2D)                  <- moon_base_background_v1.png
  BaseAndShip (Node2D)
    ShipPad (Sprite2D)                 <- ship_pad_blue_v1.png
    BaseDome (Sprite2D)                <- base_dome_v1.png
    YellowShip (Sprite2D)              <- ship_yellow_idle_v1.png
    ShipHotspot (Area2D)
    TaskBoard (Sprite2D)               <- task_board_v1.png
  CharacterLayer (Node2D)
    Xiaoming (Sprite2D)                <- xiaoming_idle_v1.png
    MintCat (Sprite2D)                 <- mint_cat_idle_v1.png
  UI (CanvasLayer)
    BackpackPanel (Control)
      MathBadge (TextureRect)          <- math_star_badge_v1.png
      MintScarfIcon (TextureRect)      <- mint_comet_scarf_icon_v1.png
```

## 当前缺口

1. 围巾只有背包图标，不能当作宠物身体上的独立穿戴层。
2. 月球背景是整张底图，景深效果有限；后续要拆为星空、远景、月面、前景四层。
3. 角色和宠物只有待机单帧；交互感需要后续追加 idle / walk / cheer 动画帧。
