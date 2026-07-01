# 小明乐园 Godot 素材包 v2

本包由 8 张 Godot 素材图集拆分而来，包含独立 PNG、透明通道、来源图集备份、清单与预览页。

## 放置位置

将整个 `godot-assets-v2/` 目录放入：

```text
xiaoming-playground/visual design/
```

开发时将 `assets/` 复制或软链接到：

```text
godot-game/assets/
```

## 目录

- `assets/common/`：角色、宠物、通用图标、HUD、粒子
- `assets/world/moon_base/`：月球基地
- `assets/world/cockpit/`：星际驾驶舱
- `assets/world/math_island/`：数学浮空岛
- `assets/world/pinyin_island/`：拼音浮空岛
- `assets/ui/math_task/`：数学任务界面
- `assets/ui/pinyin_task/`：拼音任务界面
- `assets/ui/result/`：任务结果界面
- `source_atlases/`：拆分前的源图集，仅作可追溯参考
- `docs/asset-manifest.json`：所有 PNG 的路径、尺寸、来源坐标
- `previews/`：每组切分后的联系表与浏览页

## Godot 使用约定

- 世界中的建筑、角色、宠物、平台、装饰：使用 `Sprite2D`，锚点建议设为 `bottom_center`。
- 背景图层：`space_far.png` 与 `moon_ground_mid.png` 保留为不透明图层，使用 `Parallax2D`。
- UI 面板、按钮、徽章、反馈特效：使用 `TextureRect` / `Control`。
- 文字可变内容（题目、分数、星币数）应覆盖 `Label`，不要修改 PNG 内的固定示例文字。

## 已知限制

这批素材是从生成的图集中自动拆分。透明边缘已经清理，但还不是角色骨骼动画贴图：人物、宠物后续仍需要单独生成 walk / idle / happy 等帧序列。按钮目前是单张 normal 状态，hover / pressed / disabled 状态需后续补齐。
