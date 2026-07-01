# 小明乐园 Godot 素材包 v1

## 安装位置

将本压缩包解压到现有项目根目录：

```text
xiaoming-playground/
```

解压后会得到：

```text
xiaoming-playground/
  godot-game/
    assets/
    docs/
  generated-source-renders/
```

`godot-game/` 尚未包含完整 Godot 工程代码。本包只提供第一批组织好的美术资产、清单与资产契约；Codex 按 `.ai-bridge/current-plan.md` 创建 Godot 工程时，应直接复用这些目录。

## 文件说明

- `godot-game/assets/`：可被 Godot 场景引用的处理后 PNG。
- `godot-game/docs/asset-contract.md`：锚点、层级、交互和替换规则。
- `godot-game/docs/asset-manifest.json`：可供 Codex 读取的资产清单。
- `generated-source-renders/`：生成原稿备份，不可在场景中直接引用。

## 重要说明

独立物体原图呈现的棋盘格不是透明通道。我已根据边缘连通区域去背并输出了 RGBA 版本；自动去背能满足第一版 Godot 原型，但正式生产前仍应由美术检查白边、透明边缘和光晕。
