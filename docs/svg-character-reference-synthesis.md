# SVG 角色生成系统：参考项目经验沉淀与工程映射

> 来源调研：`public/assets/aistudio/svg-character-engine-reference-research_35b469b7.md`  
> 本文档聚焦**“学什么、避什么坑、如何落地到当前项目”**，作为后续扩展多套角色风格、灵活姿态与复杂换装系统的设计基准。

---

## 一、从 7 个参考对象提炼的核心工程方法论

### 1. DiceBear：配置驱动与可复现管线
- **核心经验**：
  - 风格包与核心引擎彻底解耦：风格包仅声明 `{ meta, schema, create }` 契约。
  - `Seed -> PRNG -> Resolved Traits` 确定性管线，保证同一编码在任何端渲染结果 100% 一致。
  - 用标准 JSON Schema 自动描述枚举选项、色板与数值范围，让编辑器 UI 自动生成控件而非手写表单。
- **工程边界**：
  - DiceBear 本质上是**头像切片叠加引擎**，无法直接解决全身比例变形、肢体关节联动、穿衣遮挡与手持器物对齐。
- **对本项目的落地**：
  - 保留与 `@dicebear/core` 的兼容壳（`createCharacterStyleFromSubStyle`），但核心计算由独立无 UI 引擎 `@vectorkit/character-kit` 承担。

### 2. Open Peeps & Humaaans：人物部件颗粒度与混搭一致性
- **核心经验**：
  - **组件颗粒度决定自由度**：将人物拆为「头部 / 发型前后层 / 表情五官 / 躯干上装 / 下装 / 手臂 / 鞋履 / 随身器物」，才能用较少基础资产乘出大量组合。
  - **视觉风格统一锁**：同一画风下的描边粗细（`strokeWidth` 与 `detailStrokeWidth`）、圆角倒角（`stroke-linejoin="round"`）、高光与阴影透明度必须由调色板统一注入，而不是写在单个 SVG 死色值里。
  - **兼容性不是无约束互换**：高髻发冠与帽子、长裙摆与裤装、不同袖型与手持物之间存在天然互斥与隐藏规则，必须显式建模 `incompatiblePairs` 与 `autoHideSlots`。
- **对本项目的落地**：
  - 目前上装与下装仍耦合在单个 `clothing` 蓝图中；后续扩展换装系统时，需逐步演化为 `top` + `bottom`（可被 `dress`/`robe` 覆盖）+ `outerwear` 的多层穿搭模型。

### 3. Anime Character Creator（rhedak）：参数化几何绘制
- **核心经验**：
  - 对需要随体态（瘦、标准、沙漏、宽肩、丰润）或动作连续变化的部件（躯干、袖筒、裤管、长裙摆），**不能靠静态贴图缩放**（会导致描边粗细变形、肩腋接缝错位），必须用几何顶点插值 + 贝塞尔路径生成。
  - **先外描边后填充（Outline-Under-Fill）**与**开放袖口描边（Forearm Stroke）**：用双倍描边先画轮廓底线再叠纯色填充，并在前置手臂与衣身交界处使用局部开放描边，能彻底消除“贴纸感”和肩部黑圈接缝。
- **对本项目的落地**：
  - `buildSmoothLimbPath`、`buildForearmStrokePath` 与 `buildTorsoPath` 已实现这套方法；后续新风格（如日系二次元、仙侠宽袖）应复用统一蒙皮算子，只需新增 `TorsoCut` 或袖型参数即可。

### 4. animeStudio：2D 骨骼、IK 约束与声明式姿态数据
- **核心经验**：
  - **骨骼与外观分离**：骨架关节点（`pelvis` / `neckBase` / `shoulder` / `elbow` / `wrist` / `knee` / `ankle`）只由几何与运动学计算产生，衣服/手/鞋履全部绑定到骨架插槽（Socket），而不是为每个动作重画一套衣服。
  - **IK 接地约束**：站立或迈步时通过二段式解析 IK（`solveLegIK`）锁死鞋底落地面 `GROUND_ANKLE_Y`，避免换身高、换宽窄骨架时角色“浮空”或“插地”。
  - **姿态数据化**：姿势不应写死在巨大的 `if/switch` 逻辑里，而应抽成**声明式姿态预设数据（PosePresetSpec）**，包括脊柱倾角、骨盆倾角、左右臂目标位姿、图层前后序（`armsOrder`）与手部默认语义。
- **对本项目的落地**：
  - 将 `kinematics.ts` 的硬编码分支改造为注册式 `PosePresetSpec`，让后续新增坐姿、抱臂、双持兵器、侧身等姿态只需追加配置数据。

### 5. Sapiens / Blush / charactercreator：混合资产管线与工作台交互
- **核心经验**：
  - **JSON 不是自动绘画工具**：JSON/TS 配置负责描述分类归属、调色板、锚点定位和互斥规则；真正有艺术辨识度的部件（复杂发丝、云肩刺绣、玉簪、机械背包）必须采用**混合管线**：
    1. **参数化绘制器（Parametric Builder）**：用于随身形/骨骼动态变形的躯干、衣袖、裙裤。
    2. **声明式 SVG 模板（Declarative SVG Template）**：用于头部、发饰、眼镜、手持器物、固定徽章等资产，支持用 `{{clothingPrimary}}`、`{{ink}}` 等 Token 占位符直接注入调色板，降低美术资源接入成本。
  - **风格优先（Style-First）的信息架构**：用户先选「一级大类 → 二级具体风格」，同一角色内通过视口滚轮推拉切换「半身特写 / 全身立绘」，并用正交开关切换「彩稿 / 白模 / 墨线稿」。

---

## 二、当前项目的真实短板清单（优化前诊断）

在扩展更多新风格与更灵活的姿势/换装前，审视当前代码发现以下 5 个必须在底层提前解决的隐患：

1. **核心引擎存在硬编码资产 ID 与封闭类型联合**：
   - `packages/character-kit/src/types/index.ts` 中写死了所有发型/服饰/配件枚举；
   - `layers/order.ts` 中硬编码了 `NECK_PENDANT_IDS` 与 `HANDHELD_PROP_IDS`。新增风格加一把折扇或佩剑就得改引擎代码。
2. **姿态计算与姿态配置耦合**：
   - `getPoseRig` 内部用 `switch` 硬编码姿势坐标，不利于按风格扩展专属动作库或通过 JSON 配置注册新动作。
3. **缺少声明式 SVG 模板渲染通道**：
   - 目前所有部位都必须写 TypeScript 函数拼接字符串；引入大量非变形类小部件（发卡、耳饰、武器、包袋）时，需要支持带 Token 占位符的纯 SVG 模板。
4. **前端 UI 仍残存二元风格分支与手工字典**：
   - `CharacterPage.tsx` 与 `characterLabels.ts` 存在 `'global' | 'eastAsian'` 二选一逻辑和 125 条重复中文映射，实际上 `assets.manifest.json` 与 `styles/*.json` 已经自带完整元数据。
5. **服饰系统上下装尚需拆层**：
   - 当前上衣和下装绑定在同一个 `GarmentBuilder` 内部，后续需要为「上装 `top` + 下装 `bottom` + 外套 `outerwear` + 连身袍裙 `dress/robe`」建立标准化分层契约与遮挡规则。

---

## 三、版权与素材治理红线（复用前必查）

1. **代码许可 ≠ 素材许可**：即使开源工具代码是 MIT，其内置插画 SVG 可能是 CC-BY、CC-NC 或禁止二次分发生成器。
2. **来源台账化**：后续若引入外部合规开源 SVG 部件或内部设计师原画，必须在 `assets.manifest.json` 中记录 `source`、`license` 与 `author` 元数据，未验明许可的第三方矢量图严禁进入正式包。
