# Xiaoming Playground Godot Slice

This is the independent Godot 4.x project for the first playable vertical slice.

## Local Godot Command

```powershell
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64.exe" --version
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64_console.exe" --version
```

Verified version:

```text
4.7.stable.official.5b4e0cb0f
```

## Open In Editor

```powershell
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64.exe" --path godot-game
```

## Headless Tests

```powershell
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64_console.exe" --headless --path godot-game -s res://tests/test_scene_router.gd
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64_console.exe" --headless --path godot-game -s res://tests/test_profile_store.gd
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64_console.exe" --headless --path godot-game -s res://tests/test_game_state_rewards.gd
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64_console.exe" --headless --path godot-game -s res://tests/test_item_catalog.gd
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64_console.exe" --headless --path godot-game -s res://tests/test_game_state_pet_equipment.gd
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64_console.exe" --headless --path godot-game -s res://tests/test_backpack_panel.gd
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64_console.exe" --headless --path godot-game -s res://tests/test_world_scenes.gd
```

If newly copied PNG assets fail to load in headless tests, import resources once:

```powershell
& "C:\Users\Administrator\AppData\Local\Programs\Godot\4.7\Godot_v4.7-stable_win64_console.exe" --headless --path godot-game --import
```

## Current Scope

- Stage A scaffold, Stage B profile/reward foundation, Stage C item/backpack equipment foundation, and Stage D world scene path.
- Existing web prototype files remain untouched.
- Runtime art is placeholder-only until independent transparent assets are produced.

## Implemented So Far

- `SceneRouter` maps route IDs to scene paths.
- `ProfileStore` loads, saves, deletes, and creates the default local profile.
- `GameState.award_mission()` applies mission rewards once per call through a single settlement interface.
- `ItemCatalog` defines the first two items: `math_star_badge` and `mint_cat_scarf`.
- `BackpackPanel` can list owned items and equip the mint scarf to the mint cat through `GameState`.
- `MoonBase`, `Cockpit`, and `MathIsland` scenes provide the first world path: base -> cockpit -> math island.

## Asset Source

Runtime assets were copied from `xiaoming-godot-assets-v1/godot-game/assets/`.
Stage D cockpit and math island runtime assets were copied from `xiaoming-godot-assets-v1/assets/`.
The source pack notes that `generated-source-renders/` are backup renders and must not be referenced by Godot scenes.
