# Task Plan

目标：执行 Godot 第一阶段垂直切片的阶段 A，建立可打开、可测试的独立 Godot 工程骨架。

范围：只新增/维护 `godot-game/`、根目录任务状态文件和 `.ai-bridge/` 状态文件。

非目标：不修改现有 `index.html`、`css/`、`js/` 网页原型；不实现完整垂直切片；不提交 Git commit。

阶段：
- A1 检查 Git 状态和 Godot CLI。
- A2 创建 Godot 工程骨架、README 和路由测试。
- A3 先运行失败的路由测试，再实现最小 `SceneRouter`。
- A4 运行通过验证并更新 `.ai-bridge` 状态。
- B1 先写 `ProfileStore.default_profile()` / JSON 存取测试，再实现 `profile_store.gd`。
- B2 先写 `GameState.award_mission()` 测试，再实现统一奖励结算。
- C1 先写 `ItemCatalog` 测试，再实现首期道具目录。
- C2 先写宠物围巾装备测试，再实现 `GameState.equip_pet_item()`。
- C3 先写背包面板测试，再实现库存过滤和围巾装备入口。
- D1 先写世界场景加载/热点/转场目标测试，再创建三个世界场景。
- D2 默认主场景切换到月球基地，并用无头启动验证项目可运行。

验收标准：
- `godot-game/project.godot` 存在，默认主场景为 `res://scenes/main.tscn`。
- `godot-game/tests/test_scene_router.gd` 可用 Godot headless 执行。
- `SceneRouter.get_scene_path("moon_base")` 返回月球基地场景路径。
- README 记录本机 Godot 命令和测试命令。
- 一次奖励能增加星币、经验、库存，并可从 JSON 存档重新加载。
- 背包只显示库存数量大于 0 的道具，且能把 `mint_cat_scarf` 装备到 `mint_cat` 并保存。
- 默认进入月球基地，基地/驾驶舱/数学岛场景可加载并暴露正确热点目标。
