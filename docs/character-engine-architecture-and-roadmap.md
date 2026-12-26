# 角色引擎可扩展架构规范与演进路线图

> 目标：确保后续扩展 **3~10 套全新画风大类/子风格**、**动态灵活姿态库** 与 **分层换装系统** 时，只增量维护 `@vectorkit/style-characters` 数据包，**无需修改 `@vectorkit/character-kit` 核心算法或前端 UI 组件**。

---

## 一、三层架构总览与依赖方向

```text
src/ (React Web 应用层)
  ├── lib/styleEngine/         # 多源 SVG 调度总线（适配 DiceBear / 自研 SVG / 角色系统）
  └── features/character/      # 纯数据驱动 UI（读 Category / SubStyle / Manifest 渲染控件）
         │
         ▼
packages/style-characters/       # 纯数据与素材层（零 React、零逻辑分支）
  ├── categories/*.json        # 一级风格分类（浏览导航：现代都市 / 中国风 / 二次元…）
  ├── styles/<cat>/<sub>/      # 二级具体风格（style.json / palette.json / compatibility.json）
  ├── manifests/               # 资产总清单（ID、中文名、插槽、锚点、行为标记、许可信息）
  └── assets/                  # 混合资产库（参数化 TS 蓝图 + 声明式 SVG 模板）
         │
         ▼
packages/character-kit/     # 独立纯 TS 角色生成引擎（零 React、零具体资产 ID）
  ├── core/                    # 调色板 Token 解析
  ├── geometry/                # 数学工具 & 正交相机映射
  ├── pose/                    # 骨骼度量、二段式 IK、注册式 PosePresetSpec、 articulated 手部
  ├── layers/                  # 标准 Z-Index 图层序列（不硬编码具体素材 ID）
  ├── rendering/               # 服装蒙皮引擎 + SVG Token 模板渲染器
  ├── compatibility/           # 子风格白名单、互斥对校验、自动降级回退
  ├── validation/              # 分类/子风格/Manifest/渲染器闭环校验
  └── registry/                # 运行时统一注册中心（支持动态扩展分类、风格、姿态、资产）
```

**铁律**：`character-engine` 永远不允许出现具体文化题材或素材 ID（如 `mamianSet`、`jadeHairpin`）；所有具体语义通过 Manifest `behavior` 与配置声明驱动。

---

## 二、核心机制设计规范

### 1. 统一空间坐标系与 Socket 锚点系统

所有角色在统一的世界坐标系下完成装配，半身特写与全身立绘仅通过 SVG `viewBox` 切换，**禁止在不同画幅下各写一套坐标**：

| 锚点 / Socket ID | 基准坐标与变换规则 | 挂载内容示例 |
| :--- | :--- | :--- |
| `head` / `face` / `crown` / `ears` | 头部空间中心 `(100, 122)`，缩放 `0.88`，跟随 `rig.headOffset` 与 `rig.headRotation` | 脸型、五官、前后发层、眼镜、帽饰、发簪、耳坠 |
| `neck` | 对齐 `rig.neckBase`，跟随 `rig.spineLean` 与 `rig.metrics.neckScale` | 颈部素体、挂颈相机、玉佩吊坠 |
| `torso` | 绑定 `neckBase`、`shoulderL/R`、`waistL/R`、`hipL/R` 动态蒙皮路径 | 紧身、风衣、交领、立领、广袖袍等上装与外套 |
| `pelvis` / `bottom` | 绑定 `waistL/R`、`hipL/R`、`crotch`、`kneeL/R`、`ankleL/R` | 裤装、百褶马面裙、A 字裙、半身裙 |
| `ankle` | 对齐 `rig.ankleL` / `rig.ankleR`，随 `footAngleL/R` 旋转 | 运动鞋、乐福鞋、靴子、布履、赤足 |
| `propAnchor` | 对齐持物侧手腕 `rig.propAnchor` 与角度 `rig.propAngle`，支持 `handheld` / `crookHang` | 托特包、咖啡杯、折扇、茶盏、卷轴、手持道具 |

### 2. 图层栈与遮挡顺序契约（`CHARACTER_LAYER_ORDER`）

从底层到顶层严格按 21 级标准渲染栈装配，消除任意部件“悬浮贴片感”：

1. `hairBack`（后发层）
2. `legsSkin`（双腿素体）
3. `shoes`（鞋履）
4. `neckBase`（颈部素体）
5. `trousersAndSkirt`（下装 / 裙摆）
6. `garmentBackArms`（处于躯干后侧的手臂皮肤+手掌+衣袖）
7. `garmentTorso`（躯干主衣身 + 裁剪内衬纹样 + 领口覆盖）
8. `garmentFrontArms`（处于躯干前侧的手臂皮肤+手掌+衣袖）
9. `bodyAccessory`（挂颈配饰 / 手持器物主体）
10. `propGripOverlay`（手掌手指在前侧包裹道具握柄的遮挡指节）
11. `headAccessoryBack`（插在后脑发髻上的簪体背面）
12. `ears` → `faceBase` → `cheek` → `brows` → `eyes` → `nose` → `mouth`
13. `hairFront`（前发丝与刘海）
14. `headAccessoryFront`（眼镜、帽子、簪头珠饰、耳坠）
15. `skeletonGuides`（可选骨骼调试参考线）

### 3. 混合资产渲染模型（Hybrid Asset Pipeline）

针对不同复杂度部件采用最合适的表达形式，全部统一纳入 `CharacterEngineRegistry`：

- **A 类：参数化几何蒙皮（Parametric TS Builder）**
  - **适用**：上衣、外套、长裙、广袖袍、裤装等需要随 5 档身形宽窄（`slender` ~ `relaxed`）与四肢 IK 运动发生**形变**的部件。
  - **核心要求**：所有衣片基于 `rig.metrics` 动态插值；细节纹样放入 `<clipPath>` 裁剪域内；前臂采用开放路径描边防肩部黑圈。
- **B 类：声明式 SVG Token 模板（Declarative SVG Template）**
  - **适用**：眼镜、耳饰、发卡、头冠、手持器物、固定徽章等无需非刚性形变的部件，仅需通过 Socket 锚点平移/旋转/配色。
  - **Token 规范**：模板支持 `{{skin}}`、`{{skinShadow}}`、`{{hair}}`、`{{clothingPrimary}}`、`{{clothingSecondary}}`、`{{accessory}}`、`{{glasses}}`、`{{ink}}`、`{{strokeWidth}}`、`{{detailStrokeWidth}}`，由引擎的 `renderSvgTemplate()` 在运行期安全替换，天然自动兼容「彩稿 / 白模 / 墨线稿」三种渲染模式。

### 4. 资产行为元数据驱动（Manifest `behavior`）

所有资产特殊行为在 `assets.manifest.json` 声明，取代引擎内部硬编码集合：

```json
{
  "id": "foldingFan",
  "name": "文人折扇",
  "slot": "accessories",
  "anchor": "propAnchor",
  "behavior": {
    "triggersHoldingPose": true,
    "hideInPortrait": true
  }
}
```

- `isNeckPendant`: 在半身特写画幅下仍然展示该挂饰。
- `triggersHoldingPose`: 自动切换持有手势并触发 `propGripOverlay` 手指前遮挡层。
- `hideInPortrait`: 半身特写中自动收敛隐藏（如鞋履、手持包具）。
- `suppressesBottom`: 连衣裙/长袍类服饰在扩展独立下装时自动声明遮蔽下装槽位。

---

## 三、扩展新风格、新姿态与新换装的标准 SOP

### 场景 1：新增一套二级风格（如「二次元 · 日系校园」）
1. 若无对应一级分类，在 `packages/style-characters/categories/` 新增 `anime.json`。
2. 在 `packages/style-characters/styles/anime/campus/` 新增 `style.json`、`palette.json`、`compatibility.json`。
3. 新增该风格的 SVG 模板或服饰蓝图到 `packages/style-characters/assets/styles/anime/`。
4. 在 `manifests/assets.manifest.json` 登记新素材与对应 `subStyles`。
5. 执行 `npx tsx scripts/validate-assets.ts && npx tsx scripts/validate-styles.ts` 验证闭环；**UI 工坊与画廊会自动读取并渲染，无需修改前端组件判断分支**。

### 场景 2：新增一套骨骼姿态（如「礼仪拱手 / 盘坐 / 持剑」）
1. 在 `packages/character-kit/src/pose/posePresets.ts` 注册新的 `PosePresetSpec`（声明脊柱角、骨盆偏移、双臂肘/腕目标或角度、手型默认与双脚站位）。
2. 在 `SubStyleConfig.visualRules.poses` 中启用该姿态 ID 即可被引擎校验与工作台渲染。

### 场景 3：向独立「上装 + 下装 + 外套」多层换装演进
1. 保留现有复合 `clothing` 作为兼容层，在 `AssetSlotId` 规划独立 `bottom` 与 `outerwear` 槽位。
2. 利用 `behavior.suppressesBottom` 与 `compatibility.incompatiblePairs` 实现「穿连衣裙/长袍自动隐藏下装，穿短衫自动挂载独立裙装或裤装」。
3. 下装渲染器只依赖 `rig.waistL/R`、`rig.hipL/R`、`rig.kneeL/R`、`rig.ankleL/R`，做到跨风格跨上装无损混搭。
