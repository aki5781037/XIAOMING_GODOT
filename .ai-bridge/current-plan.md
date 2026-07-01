# 小明乐园 Godot 第一阶段垂直切片方案

Updated: 2026-06-27T03:57:40.778Z
Workspace: E:\CHATGPT本地仓库\xiaoming-playground
Target agent: Codex (codex)

## Plan

# 小明乐园 Godot 第一阶段：Codex 执行方案

## 0. 任务定位

把现有 `xiaoming-playground` 从“网页交互原型”升级为“双端架构”的第一步：

- **Godot 2D 游戏端**：儿童实际游玩的月球基地、飞船、任务岛、答题、奖励、背包、宠物外观。
- **现有 HTML/CSS/JS 网页端**：暂时保留，作为功能规则参考；未来承接家长后台、学习报告、运营配置。

本期只构建一个 **可玩的 Godot 垂直切片**，验证世界沉浸感、任务奖励、背包和宠物装备是否形成闭环。

## 1. 本期唯一目标

让玩家可完整走通：

```text
月球基地
  → 点击右侧黄色飞船
  → 星际驾驶舱
  → 数学浮空岛
  → 点击速算岛
  → 10 道四选一速算题
  → 结果结算
  → 获得星币 + 速算星章
  → 打开背包查看道具
  → 回到月球基地
```

同时要能在背包中获得并装备一条“薄荷彗星围巾”到薄荷绿太空猫身上，验证后续宠物/人物换装架构。

## 2. 明确禁止事项

1. **不要修改**已有 `index.html`、`css/`、`js/` 里的网页原型代码。
2. 不要把 `visual design/*.png` 直接裁成游戏运行时素材。
3. 不要先做完整商城、成就、拼音、多人、账号、云同步、支付、开放世界移动。
4. 不要把全部逻辑塞进一个 `main.gd`。
5. 不要在答对每一题时直接落盘发放奖励；整局结束后只允许统一结算一次。
6. 不要为了做“景深”上 3D 或复杂物理；使用 Godot 2D 分层、视差、前景遮挡、镜头微动即可。

## 3. 当前视觉基准（必须保留）

项目已有以下视觉稿：

- `visual design/1.月球基地默认状态.png`
  - 16:10 宽屏。
  - 中央偏后：温暖发光玻璃穹顶月球基地。
  - 右侧：最大入口为黄色圆润飞船 + 蓝色发光停泊坪。
  - 中央前景：小明和薄荷绿太空猫。
  - 左侧：荣誉墙/任务看板。
- `visual design/2.星际驾驶舱默认状态.png`
  - 深紫蓝宇宙背景。
  - 全景舷窗主体。
  - 左侧蓝色数学星球，右侧橙粉拼音星球。
  - 小明主驾驶，薄荷绿太空猫副驾驶。
- `visual design/3.数学浮空岛.png`
  - 与月球基地同一绘本宇宙风格。
  - 不要底部固定深色导航栏。

相关设计规范在：

- `docs/immersive-universe-redesign-plan.md`
- `docs/page-visual-specifications.md`
- `docs/visual-design-system.md`
- `docs/moon-base-information-architecture.md`

## 4. 目录与边界

在根目录新增一个完全独立的 Godot 工程，所有新代码放这里：

```text
godot-game/
  project.godot
  README.md
  autoload/
    scene_router.gd
    profile_store.gd
    game_state.gd
  data/
    item_catalog.gd
  scenes/
    main.tscn
    world/
      moon_base.tscn
      cockpit.tscn
      math_island.tscn
    missions/
      math_mission.tscn
      mission_result.tscn
    ui/
      hud.tscn
      backpack_panel.tscn
  scripts/
    world/
      moon_base.gd
      cockpit.gd
      math_island.gd
    missions/
      math_mission.gd
      mission_result.gd
    ui/
      hud.gd
      backpack_panel.gd
  assets/
    reference/
    world/moon_base/
    world/cockpit/
    world/math_island/
    characters/xiaoming/
    pets/mint_cat/
    items/
    ui/
  tests/
  docs/
    asset-contract.md
```

### 文件职责

- `scene_router.gd`：只处理场景 ID 与场景路径映射、切换。
- `profile_store.gd`：只处理 `user://` JSON 存档的加载、默认档案、保存。
- `game_state.gd`：游戏内内存状态、统一奖励结算、`profile_changed` 信号。
- `item_catalog.gd`：道具定义，不保存玩家拥有数量。
- 世界场景脚本：只处理本场景交互热点和转场。
- `math_mission.gd`：题目、答题状态、局内正确数量；不能直接写奖励。
- `mission_result.gd`：唯一有权调用 `GameState.award_mission()` 的页面，必须防重复发奖。
- `backpack_panel.gd`：读取库存、装备宠物围巾、更新表现。

## 5. Godot 技术方案

### 5.1 运行配置

- Godot 4.x。
- 逻辑画布：1440×1024，16:10。
- `stretch/mode = canvas_items`。
- 目标设备：先电脑与横向平板；本期不处理竖屏。
- 每个世界场景使用 `Node2D` 根节点。
- HUD 与背包必须在 `CanvasLayer`，不随相机移动。

### 5.2 伪 3D 景深规则

每个世界场景至少分为：

```text
远景：星空 / 星云 / 远方星球
中景：月面 / 基地 / 飞船 / 任务设施
角色层：小明 / 宠物
前景：石头 / 雾 / 栏杆 / 光粒
固定 UI：星币、背包、返回按钮、任务提示
```

推荐层级：

```text
WorldRoot (Node2D)
  ParallaxBackground
    FarLayer
    MidLayer
    NearLayer
  CharacterLayer
  ForegroundLayer
  CanvasLayer
```

视觉要求：

- 远景移动最慢；中景中等；前景最快。
- 飞船、人物、宠物必须有独立影子或 Godot 阴影效果，不能把阴影烘焙进地面背景。
- 前景元素可以轻微遮挡角色下半身，形成空间层次。
- 不做整屏卡片式 UI，不要出现旧网页端的固定底部深色导航条。

## 6. 本地玩家档案数据

存储路径：`user://xiaoming_profile_v1.json`

初始化数据：

```json
{
  "schema_version": 1,
  "player_name": "小明",
  "coins": 50,
  "experience": 0,
  "level": 1,
  "active_pet_id": "mint_cat",
  "pets": {
    "mint_cat": {
      "name": "薄荷",
      "equipped_scarf_id": "scarf_default"
    }
  },
  "inventory": {
    "math_star_badge": 0,
    "mint_cat_scarf": 1
  },
  "mission_progress": {
    "math_speed_run_completed": false
  }
}
```

### 6.1 统一结算接口

所有任务奖励只走下面的接口：

```gdscript
func award_mission(reward: Dictionary) -> void:
    # 更新 coins / experience / inventory
    # 保存 profile
    # 发出 profile_changed
```

奖励格式：

```gdscript
{
  "coins": 20,
  "experience": 10,
  "items": {
    "math_star_badge": 1
  }
}
```

### 6.2 道具目录

首期仅定义：

```gdscript
"math_star_badge": {
  "id": "math_star_badge",
  "name": "速算星章",
  "category": "badge",
  "equip_slot": "",
  "icon": "res://assets/items/math_star_badge.png"
},
"mint_cat_scarf": {
  "id": "mint_cat_scarf",
  "name": "薄荷彗星围巾",
  "category": "pet_outfit",
  "equip_slot": "scarf",
  "icon": "res://assets/items/mint_cat_scarf.png"
}
```

## 7. 具体实施顺序

### 阶段 A：工程和验证基础

1. 检查本机是否有 Godot 4.x CLI；记录实际命令名（可能是 `godot`、`godot4` 或可执行文件绝对路径）。
2. 新建 `godot-game/`，创建 `project.godot` 和最小 `main.tscn`。
3. 创建 `scene_router.gd`；先写 Headless 测试，再实现路由。
4. README 中写清楚编辑器启动与 Headless 测试命令。

完成标志：Godot 能打开项目；路由测试可运行。

### 阶段 B：存档和奖励基础

1. 先写 `ProfileStore.default_profile()` 测试。
2. 再写 `GameState.award_mission()` 测试。
3. 实现 JSON 读写，读失败回退默认档案。
4. 自动加载：`ProfileStore`、`GameState`、`SceneRouter`。

完成标志：一次奖励增加星币、经验、库存，且存档可重新加载。

### 阶段 C：道具和宠物装备能力

1. 实现 `ItemCatalog`。
2. 实现背包面板：显示库存大于 0 的道具。
3. 点击“给薄荷装备”时更新 `equipped_scarf_id` 并保存。
4. 月球基地的宠物节点根据该字段切换围巾 Sprite。

完成标志：围巾装备后，回到基地仍可见，并且重新打开项目后状态保留。

### 阶段 D：世界场景

1. 月球基地：右侧黄色飞船是主入口；包含人物、宠物、飞船、任务看板、HUD、背包热点。
2. 驾驶舱：数学星球可点击；拼音星球显示“即将开放”；返回基地按钮。
3. 数学浮空岛：速算岛可点；其他两个入口锁定并显示简短解锁文案。

完成标志：基地 → 驾驶舱 → 数学岛路径完整；没有底部固定网页导航栏。

### 阶段 E：数学任务与结果页

1. 生成 10 道 10 以内加减法题，每题 4 个选项。
2. 局内只记录分数；不直接发奖励。
3. 结果页：正确数、正确率、奖励、继续 / 返回数学岛 / 返回基地。
4. 结果页必须带 `reward_committed` 防重复结算。
5. 正确数 >= 8：`+20 星币 +10 经验 +1 速算星章`；低于 8：`+8 星币 +4 经验`。

完成标志：从基地完成一局后，星币变化、星章出现背包中；刷新或重进结果页不会再发一次奖励。

### 阶段 F：资产契约

1. 把前三张完整效果图复制到 `assets/reference/`，仅作参考，不被场景引用。
2. 在 `godot-game/docs/asset-contract.md` 建立资产登记表：

```markdown
| Asset ID | 文件 | 尺寸 | 锚点 | 场景层 | 光源 | 是否可交互 | 备注 |
```

3. 每个最终资产必须独立透明背景、完整轮廓、锚点一致；角色衣服、宠物围巾必须可独立替换。
4. 所有占位图的文件名、节点名、尺寸、锚点、点击区域从现在起固定，未来美术替换不得破坏。

完成标志：完整参考图不被 `.tscn` 直接引用，所有可交互对象有独立节点和碰撞区域。

## 8. 测试与验证

最少自动测试：

```text
tests/test_scene_router.gd
tests/test_profile_store.gd
tests/test_game_state_rewards.gd
tests/test_item_catalog.gd
tests/test_math_rewards.gd
```

推荐命令：

```text
godot --headless --path godot-game --script res://tests/test_scene_router.gd
godot --headless --path godot-game --script res://tests/test_profile_store.gd
godot --headless --path godot-game --script res://tests/test_game_state_rewards.gd
godot --headless --path godot-game --script res://tests/test_item_catalog.gd
godot --headless --path godot-game --script res://tests/test_math_rewards.gd
```

若本机 Godot 命令不是 `godot`，先在 README 写入实际命令路径，然后使用对应路径。

人工验收清单：

- [ ] 现有网页原型文件完全没改。
- [ ] Godot 项目能打开，默认进入月球基地。
- [ ] 月球基地包含明显视差层，HUD 固定。
- [ ] 黄色飞船可点击进入驾驶舱。
- [ ] 驾驶舱数学星球可进入数学岛。
- [ ] 数学岛速算入口可进入 10 题任务。
- [ ] 结果页奖励只结算一次。
- [ ] 背包能看到速算星章与薄荷围巾。
- [ ] 装备薄荷围巾后，宠物形象改变且保存。
- [ ] 无任何完整效果图被当作运行时背景或切图素材使用。

## 9. Codex 工作方式要求

1. 先检查工程、Godot 版本与现有 Git 状态；不要删改未提交的 `docs/`、`visual design/`、`xiaoming-universe-visual-proposal/`。
2. 每一阶段先做可测试的最小实现，再继续下一阶段。
3. 每完成一个阶段，运行对应测试并记录结果。
4. 每个阶段完成后做一次 Git commit，建议提交信息：

```text
feat(godot): scaffold project and routing
feat(godot): add profile rewards and inventory
feat(godot): add moon base cockpit and math island
feat(godot): add math mission result flow
docs(godot): add asset contract
```

5. 一旦发现缺少透明资产，不要从完整效果图硬裁；保持占位节点和资产契约，标记缺少的具体 Asset ID。
6. 在完成第一期后，生成 `godot-game/README.md`：启动方式、测试方式、目录说明、已完成功能、待补资产清单。

## 10. 第二期以后再做

第一期验收通过后再建立独立计划：

1. 拼音浮空岛、拼音三种玩法与奖励。
2. 人物换装、多件宠物装备、飞船皮肤。
3. 商店、奖励池、基地装饰、成长任务。
4. 网页家长后台、账号、云同步、题库与运营配置。

## Implementation contract

- Work from this plan in small, reviewable steps.
- Keep edits scoped to the requested task and existing project conventions.
- Run focused verification before handing work back.
- Update .ai-bridge/agent-status.md with files touched, checks run, results, blockers, and review notes.
- Save the final review diff to .ai-bridge/implementation-diff.patch when practical.
- Append notable execution events to .ai-bridge/execution-log.jsonl when the implementation agent supports logging.
