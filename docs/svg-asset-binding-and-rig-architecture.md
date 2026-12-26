# 矢量角色与插画底层机制：原型骨架、资产绑定与混合管线规范

> 目标：用专业工程术语厘清“纸娃娃 / 搭积木 / 骨骼蒙皮 / JSON 绑定”的真实边界，明确**为什么成熟系统能做到设计师只增量加素材而引擎一行不改**，并给出统一的目录归类标准。

---

## 一、核心概念翻译表（直觉 → 行业标准术语）

| 你的直观理解 | 行业标准术语 | 核心作用 |
| :--- | :--- | :--- |
| “底层骨骼只定义几套固定形态” | **Archetype / Base Rig（原型素体 / 黄金骨架）** | 一个风格锁定 1~4 套经过反复推敲比例的素体（如 6.5 头身日常、7.5 头身都市、10 头身时装），而非无限变形 |
| “给不同姿态分别画对应服装” | **Pose-Specific Assets（定姿静态切片）** | 针对某一姿态精绘的完整衣服 SVG，换动作不强行拉伸，细节与高级感最高 |
| “JSON 里把形态、姿态和素材绑定” | **Asset Manifest + Compatibility Matrix（资产清单 + 兼容绑定矩阵）** | 用纯 JSON 声明每件素材归属哪个素体、允许哪些姿态、挂在哪个关节点、与哪些部件互斥或成套 |
| “挂在某个关节点上的饰品” | **Socket / Anchor Binding（插槽锚点挂接）** | 像耳坠、眼镜、折扇、手包这类不变形的刚体，只画 1 份，按锚点坐标与旋转自动跟随任意姿态 |
| “以后扩展只交给设计师，引擎不改” | **Data-Driven Pipeline（数据驱动资产管线）** | 引擎只认统一协议（读取 Manifest、查兼容、按 Z 序装配、注入调色板 Token），永远不写死具体素材 ID |

---

## 二、三种素材实现形式的真实分工（不是二选一，而是按部件分级）

成熟商用系统（如《闪耀暖暖》、Picrew、Spine/Live2D、Humaaans/Open Peeps）的核心引擎**永远不变**，变化的是**不同部位采用的素材形式（`renderType`）**：

| 类型 | 素材形式 | 最适合的部位 | 优点 | 代价 / 限制 |
| :--- | :--- | :--- | :--- | :--- |
| **A 类：定姿精绘切片** (`posed-svg`) | 设计师直接对着某一姿态素体画好的整件/组合 SVG | 高定时装整套、复杂手绘褶皱、极讲究剪裁气场的造型 | **品质天花板**、零变形、零拼接缝、完全还原设计师笔触 | 换姿态需要针对新姿态单独配图（或绑定只在专属姿态下出现） |
| **B 类：参数化蒙皮** (`parametric`) | 根据骨骼关节点实时求解贝塞尔路径 | 紧身衣、常规袖筒、裤管、A 字裙、基础躯干 | **1 份代码通吃多体型与多姿态** | 极复杂手绘艺术褶皱的表达成本高，需要严格遵守贴合与协调规则 |
| **C 类：锚点静态模板** (`socket-template`) | 带 `{{ink}}` / `{{clothingPrimary}}` 占位符的纯 SVG 片段 | 头饰、发簪、眼镜、耳坠、折扇、手包、云纹徽章 | **美术成本最低**，1 份素材通吃所有姿态与彩稿/白模/线稿模式 | 不能处理非刚性大变形；手持道具需声明手部可见性约束 |
| **D 类：材质纹理层** (`pattern / filter`) | 可平铺 `<pattern>`、渐变与纸感滤镜 | 织锦、四叶云纹、格纹、生丝暗纹、冷压宣纸颗粒 | 通过 `<clipPath>` 裁切复用，零冗余几何 | 需统一由顶层 `<defs>` 注册并按 seed 隔离 ID |

> **关键结论**：之前 `coutureCroquis` 出现“像贴上去的”，根因不是底层引擎不能画，而是**误把本该用 A 类（整件定姿精绘 / 成套蓝图）处理的复杂时装结构，拆成散装的 B 类异色零件让程序随意乱拼**。

---

## 三、JSON 绑定清单（Manifest）应该声明什么？

每件素材通过一条纯数据记录接入，引擎**只读这些字段**：

```json
{
  "id": "moss-velvet-couture-set",
  "styleId": "couture-croquis",
  "rigId": "croquis-10h-v1",
  "slot": "outfitSet",
  "renderType": "posed-svg",
  "allowedPoses": ["contrapposto", "serenePoise"],
  "anchor": "torso",
  "layers": {
    "back": "assets/posed-sets/contrapposto/moss-velvet-back.svg",
    "front": "assets/posed-sets/contrapposto/moss-velvet-front.svg"
  },
  "behavior": {
    "coversSlots": ["bodice", "collar", "outerwear", "skirt"],
    "requiresVisibleHand": null
  },
  "paletteTokens": ["primary", "secondary", "bodice", "gold", "ink"]
}
```

- **随机生成时**：引擎先选定一套 `rigId` + `pose`，再**只从 `allowedPoses` 包含该姿态、且满足兼容约束的素材池里抽选**——所以每一次随机结果都像精心搭配过的作品。
- **成套控制**：高定服装通过 `coversSlots` 声明整套覆盖，杜绝“灰立领硬贴在深 V 上”的荒谬组合。
- **零侵入扩展**：设计师新增一套衣服 = 新增 SVG 文件 + 在 JSON 追加一条记录；引擎代码、UI 组件**一行不用改**。

---

## 四、推荐的统一风格目录结构

无论某个风格偏向 A 类定姿精绘、B 类参数化蒙皮，还是三者混用，都采用同一套清晰归类：

```text
styles/<style-id>/
  style.json              # 风格元数据、所属原型骨架列表（rigs）、默认色盘
  compatibility.json      # 槽位互斥、套装关联、遮挡隐藏规则
  manifests/
    assets.json           # 资产总清单（rigId / pose 白名单 / slot / renderType / anchor）
  rigs/
    <rig-id>.json         # 原型素体比例、关节点锚点（Sockets）与标准姿态预设
  assets/
    posed-sets/           # A 类：按姿态分目录的高品质定姿精绘整套/分层 SVG
      <pose-id>/
    parametric/           # B 类：随骨骼动态变形的参数化衣身/裙装/裤装生成器
    templates/            # C 类：带色彩 Token 的静态锚点 SVG（帽/发饰/耳坠/道具）
    patterns/             # D 类：可复用织物纹理、笔触与纸感滤镜资源
```

---

## 五、当前项目现状盘点（实事求是）

| 模块 | 当前成熟度 | 说明 |
| :--- | :--- | :--- |
| **`@vectorkit/vector-core`** | 已规范 | 零依赖运行时（PRNG、Scene Graph、顶层单一 `<defs>`、序列化），无需推翻 |
| **`@vectorkit/character-kit` + `@vectorkit/style-characters`** | 已接近数据驱动 | 已具备 `assets.manifest.json`、`compatibility.json`、注册式 `PosePresetSpec` 与 B/C 混合渲染管线；后续主要补齐 `outfitSet` 整套绑定与更多姿态 |
| **`coutureCroquis`（高定水墨）** | 仍为纯 TS 原型代码 | 尚未拆出独立的 `posed-sets/` 定姿 SVG + `manifest.json` 数据包，因此目前靠代码约束协调，远不如设计师精绘定姿整套自然 |

---

## 六、下一步落地建议（二选一，不再盲改）

1. **走高定精品路线（推荐用于时装插画 / 高定人物）**：锁定 2~3 套黄金 10 头身素体（`contrapposto`、`runwayWalk`、`threeQuarter`），把每套衣服升级为 **A 类定姿整套蓝图（`posed-sets/`）+ `manifest.json` 绑定**；头饰、耳坠、折扇、纹理依然走 **C/D 类复用**。
2. **走高自由换装路线（适合 `@vectorkit/character-kit` 通用系列）**：保持 **B 类参数化蒙皮 + C 类锚点模板**，逐步把 `top / bottom / outerwear` 拆成独立可叠加槽位，并强化 `compatibility.json` 中的白名单绑定。
