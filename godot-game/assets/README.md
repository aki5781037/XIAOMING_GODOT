# 小明乐园 Godot 素材包 v1

本目录是第一期 Godot 垂直切片使用的基础美术资产。

## 直接可用的运行时素材

- `world/moon_base/moon_base_background_v1.png`：月球基地背景底图。
- `world/moon_base/base_dome_v1.png`：玻璃穹顶基地建筑。
- `world/moon_base/ship_yellow_idle_v1.png`：黄色主飞船。
- `world/moon_base/ship_pad_blue_v1.png`：蓝色发光停泊坪。
- `world/moon_base/task_board_v1.png`：左侧任务看板 / 荣誉墙。
- `characters/xiaoming/xiaoming_idle_v1.png`：小明待机立绘。
- `pets/mint_cat/mint_cat_idle_v1.png`：薄荷绿太空猫待机立绘。
- `items/math_star_badge_v1.png`：速算星章。
- `items/mint_comet_scarf_icon_v1.png`：薄荷彗星围巾背包图标。

## 使用规则

1. 世界道具与角色都用 `Sprite2D`；锚点按 `docs/asset-contract.md` 设置。
2. 飞船点击必须使用独立 `Area2D + CollisionShape2D`，不要靠图片像素点击。
3. 看板上的动态文案使用 Godot `Control` 覆盖在面板中央，不能把文案烘焙进图片。
4. 这批素材已经进行棋盘背景去除并输出 RGBA PNG；边缘是自动去背结果，正式商用前建议美术做一次边缘精修。
5. `mint_comet_scarf_icon_v1.png` 仅用于背包图标。宠物穿戴效果还需要新增 `mint_cat_idle_scarf_v1.png` 或同尺寸的围巾叠层贴图。
