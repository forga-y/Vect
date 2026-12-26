import type { CoutureLayerMask } from '@vectorkit/style-illustrations';

export type ArchitectureTab = 'overview' | 'xray' | 'registry';

export type EngineNodeId = 'vectorCore' | 'domainKit' | 'stylePacks' | 'webHost';

export interface EngineNodeSpec {
  id: EngineNodeId;
  tier: string;
  title: string;
  packagePath: string;
  summary: string;
  mechanisms: string[];
  ownerRole: string;
  boundary: string;
  fileExamples: string[];
  ctaLabel: string;
  ctaTarget: 'xray' | 'registry' | 'studio-couture' | 'character';
}

export const ENGINE_NODES: EngineNodeSpec[] = [
  {
    id: 'vectorCore',
    tier: '第 1 层 · 唯一开源通用引擎',
    title: '@vectorkit/vector-core 引擎内核与 StylePack 协议',
    packagePath: 'packages/vector-core',
    summary:
      '全站只有一个真正的底层引擎：提供确定性 PRNG、顶层单一 <defs> 去重、场景图组装、renderVector() 以及统一的 StylePack 风格包清单协议。任何设计师或工具都能基于此标准发布作品。',
    mechanisms: [
      'StylePack 开放协议：自包含作者、协议、品类、能力与渲染器',
      '确定性 PRNG：同一 seed 在任意宿主输出完全一致的 SVG',
      'SvgDefsRegistry：统一管理渐变、滤镜与裁切 ID 命名空间',
    ],
    ownerRole: '开源引擎维护者',
    boundary: '零第三方运行时依赖 · 严禁反向引用 src/',
    fileExamples: [
      'packages/vector-core/src/types/stylePack.ts',
      'packages/vector-core/src/runtime/renderVector.ts',
      'packages/vector-core/src/pipeline/defsRegistry.ts',
    ],
    ctaLabel: '查看已加载的风格包清单',
    ctaTarget: 'registry',
  },
  {
    id: 'domainKit',
    tier: '第 2 层 · 可选领域能力包（按需引入）',
    title: '骨骼姿态与约束工具包（非独立引擎）',
    packagePath: 'packages/character-kit',
    summary:
      '角色只是矢量图的一种品类。骨骼姿态、手势与换装互斥规则是专门抽出的可选工具包，仅在需要“人物换装/姿态”的风格包里按需引用，海报、地形、静物等风格完全不需要依赖它。',
    mechanisms: [
      '骨架姿态算子：5 档体态与 4 组标准姿态',
      'Manifest 冲突拦截：自动处理发型/配饰/衣物遮挡互斥',
      '多态渲染：彩稿、白模与纯墨线稿共用同一份几何',
    ],
    ownerRole: '领域工具开发者',
    boundary: '仅依赖 @vectorkit/vector-core，供角色类 StylePack 按需选用',
    fileExamples: [
      'packages/character-kit/src/',
      'tests/engine/character-kit.test.ts',
    ],
    ctaLabel: '前往角色编辑器',
    ctaTarget: 'character',
  },
  {
    id: 'stylePacks',
    tier: '第 3 层 · 创作者风格包生态（8 大矢量门类）',
    title: '独立自包含 StylePack 清单与素材库',
    packagePath: 'packages/style-{characters,illustrations,icons,patterns,scenes,badges,pixel,diagrams}',
    summary:
      '每一个风格包都自带创作者信息（creator）、协议（license）、所需能力（capabilities）、素材库与 Schema；角色、插画、图标、底纹、场景、徽章、像素、图表全部在同一协议下并列扩展。',
    mechanisms: [
      '角色 & 插画：style-characters (8 套) · style-illustrations (5 套)',
      '6 大新增门类：style-icons / patterns / scenes / badges / pixel / diagrams（各 2 套，共 12 套）',
      'DiceBear 社区适配包：adapter-dicebear（31 套第三方作品，可独立插拔）',
    ],
    ownerRole: '插画师 / 角色设计师 / 图标与生成艺术作者',
    boundary: '各自独立导出 STYLE_PACKS，零 src/ 反向依赖',
    fileExamples: [
      'packages/style-illustrations/src/packs.ts',
      'packages/style-characters/src/packs.ts',
      'packages/style-icons/src/index.ts',
      'packages/style-patterns/src/index.ts',
      'packages/style-scenes/src/index.ts',
      'packages/style-badges/src/index.ts',
      'packages/style-pixel/src/index.ts',
      'packages/style-diagrams/src/index.ts',
    ],
    ctaLabel: '透视拆解高定风格包',
    ctaTarget: 'xray',
  },
  {
    id: 'webHost',
    tier: '第 4 层 · Web 展示与调试平台',
    title: '统一 StylePack 加载器与编辑器',
    packagePath: 'src/lib/styleEngine/registry.ts',
    summary:
      'src/ 不再包含任何渲染引擎或硬编码适配器胶水文件，只通过一个 registerStylePack() 入口发现并加载各包导出的 StylePack，负责界面展示、参数面板、图层透视与本地收藏。',
    mechanisms: [
      '单一 registerStylePack(pack) 加载入口',
      '自动按 Schema 生成调试表单与色板控件',
      '未来可扩展为设计师辅助创作与导出平台',
    ],
    ownerRole: 'Web 平台前端开发者',
    boundary: '纯宿主应用层 · 零 @dicebear/* 直接依赖',
    fileExamples: [
      'src/lib/styleEngine/registry.ts',
      'src/pages/ArchitecturePage.tsx',
      'src/pages/StudioPage.tsx',
    ],
    ctaLabel: '在图形库打开高定风格',
    ctaTarget: 'studio-couture',
  },
];

export type XrayLayerKey = keyof CoutureLayerMask;

export interface XrayLayerSpec {
  key: XrayLayerKey;
  order: string;
  label: string;
  mechanism: string;
  ownerFile: string;
  editorRole: string;
  explanation: string;
  rootCauseTip: string;
}

export const XRAY_LAYERS: XrayLayerSpec[] = [
  {
    key: 'joints',
    order: '调试层',
    label: 'JSON 骨骼关节锚点',
    mechanism: 'rig-json 坐标协议',
    ownerFile: 'coutureCroquis/rigs/croquis-10h.json',
    editorRole: '设计师 / 绑定师',
    explanation:
      '定义头、颈、肩、肘、腕、腰、髋、膝、踝的全部基准点位。所有服装剪裁与道具握点都从这份 JSON 派生，不写死魔法像素。',
    rootCauseTip: '若手臂贴身太死、重心歪斜或站姿僵硬，先调此文件中的 wrist / elbow / hip 坐标。',
  },
  {
    key: 'grain',
    order: '顶层',
    label: '宣纸纤维颗粒滤镜',
    mechanism: 'defs · feTurbulence',
    ownerFile: 'coutureCroquis/assets/patterns/defs.ts',
    editorRole: '美术 / 开发者',
    explanation: '用 multiply 混合模式轻覆冷压宣纸颗粒，避免矢量化“塑料光滑感”。',
    rootCauseTip: '若画面发脏或发糊，调低 grainOpacity 或检查 inkSoftFilter 的位移 scale（需 ≤ 0.6）。',
  },
  {
    key: 'prop',
    order: '前/后',
    label: '手持道具与掌心握点',
    mechanism: 'socket-template',
    ownerFile: 'coutureCroquis/assets/templates/props.ts',
    editorRole: '素材设计师',
    explanation:
      '仅在 manifests/assets.json 声明 allowProps 且对应手部可见（rightHandVisible / leftHandVisible）时才挂载，并绘制指节/铆钉扣握点。',
    rootCauseTip: '若出现“道具悬空”或穿帮，先查 manifests/assets.json 的手部可见开关，再核对 wrist 锚点。',
  },
  {
    key: 'headwearFront',
    order: '前层',
    label: '前发 / 帽冠 / 发饰',
    mechanism: 'socket-template',
    ownerFile: 'coutureCroquis/assets/templates/headwear.ts',
    editorRole: '素材设计师',
    explanation: '挂载于 rig.headCx / headCy / headTiltDeg，随头部倾角同步旋转。',
    rootCauseTip: '若发型与服装不搭，调整 manifests/assets.json 中的 compatibleHeadwear 清单即可。',
  },
  {
    key: 'outfitFront',
    order: '主层',
    label: '整套定姿服装前层',
    mechanism: 'posed-svg 精裁蓝图',
    ownerFile: 'coutureCroquis/assets/posed-sets/*.ts',
    editorRole: '服装插画设计师',
    explanation:
      '领型、衣身、袖口与裙摆在同一份贝塞尔蓝图中一体绘制，共享接缝与统一左上光源侧阴影，彻底消除“随机拼接像贴纸”的问题。',
    rootCauseTip: '若衣服显得像“贴上去的”，问题通常在此层（缺少暗谷褶皱模糊、高光脊线或接缝未咬合）。',
  },
  {
    key: 'head',
    order: '中层',
    label: '素体面部与淡妆',
    mechanism: 'rigRenderer 程序化路径',
    ownerFile: 'coutureCroquis/rigRenderer.ts',
    editorRole: '原画 / 引擎开发者',
    explanation: '绘制无多余线条的淡雅时装插画脸型、耳廓、淡腮红与微抿唇弧。',
    rootCauseTip: '头部尺寸与倾斜角来自 rigs/croquis-10h.json 的 headRx / headRy / headTiltDeg。',
  },
  {
    key: 'shoes',
    order: '鞋履',
    label: '高定鞋履挂件（5 款可选）',
    mechanism: 'socket-template',
    ownerFile: 'coutureCroquis/assets/templates/shoes.ts',
    editorRole: '鞋履与配饰设计师',
    explanation:
      '挂接至 ankleL/footL 与 ankleR/footR，涵盖绣履、细跟尖头、玛丽珍、及踝短靴与绑带凉鞋，位于长裙摆之下、赤足底模之上。',
    rootCauseTip: '若切换素白底模模式，鞋履自动收隐并展示赤足脚背与足弓素体轮廓。',
  },
  {
    key: 'mannequin',
    order: '底模',
    label: '无缝白模素体（含手臂与赤足）',
    mechanism: 'Outline-Under-Fill 双遍绘制',
    ownerFile: 'coutureCroquis/rigRenderer.ts',
    editorRole: '原画 / 引擎开发者',
    explanation:
      '第一遍用双倍宽墨线画出躯干与四肢轮廓，第二遍用无描边肤色覆盖，使肩峰、腋下、胯腿完全无缝融合。手臂与手型由 buildArmPath() 根据前臂矢量推导，非外部贴图。',
    rootCauseTip:
      '手型僵硬、像木棍或缺少拇指曲线，就是此处 buildArmPath() 的几何轮廓问题，而非服装素材问题。',
  },
  {
    key: 'headwearBack',
    order: '后层',
    label: '后发轮廓 / 帽檐背衬',
    mechanism: 'socket-template',
    ownerFile: 'coutureCroquis/assets/templates/headwear.ts',
    editorRole: '素材设计师',
    explanation: '与前发拆为双层，确保后发自然压在颈根与双肩后方，避免盖住脖颈。',
    rootCauseTip: '切换造型或新增发型时，务必同时输出 back 与 front 两个层级。',
  },
  {
    key: 'outfitBack',
    order: '后层',
    label: '服装后景（拖尾 / 折纸云领）',
    mechanism: 'posed-svg 精裁蓝图',
    ownerFile: 'coutureCroquis/assets/posed-sets/*.ts',
    editorRole: '服装插画设计师',
    explanation: '承载位于人体后方的戏剧化结构，例如扇贝折纸大领与冰蓝放射百褶拖尾。',
    rootCauseTip: '若拖尾遮挡手臂或肩颈，检查其 SVG 片段是否误放入 front 而非 back。',
  },
  {
    key: 'wash',
    order: '纸面',
    label: '水彩底斑与落地柔影',
    mechanism: 'defs · radialGradient',
    ownerFile: 'coutureCroquis/engine.ts',
    editorRole: '美术 / 开发者',
    explanation: '柔和衬托角色重心，赋予脚底接触地面而非悬空漂浮的空间感。',
    rootCauseTip: '可通过 Studio 参数中的「水彩晕染底斑」开关单独控制。',
  },
  {
    key: 'paper',
    order: '最底',
    label: '冷压宣纸渐层底色',
    mechanism: 'defs · linearGradient',
    ownerFile: 'coutureCroquis/palettes.ts',
    editorRole: '色彩策划',
    explanation: '6 套策展色盘的纸底色阶，决定整幅画作的冷暖基调与印刷气息。',
    rootCauseTip: '新增配色只需在 palettes.ts 增加一条色盘对象，无需修改渲染逻辑。',
  },
];

export interface DiagnosticGuideItem {
  symptom: string;
  causeLayer: string;
  ownerFile: string;
  solution: string;
  focusLayer: XrayLayerKey;
  preset: 'bare' | 'full' | 'outfit' | 'joints';
}

export const DIAGNOSTIC_GUIDES: DiagnosticGuideItem[] = [
  {
    symptom: '手型看起来僵硬、像木棍或比例怪异',
    causeLayer: '无缝白模素体 · 骨骼几何',
    ownerFile: 'rigRenderer.ts + croquis-10h.json',
    solution: '非服装贴图问题。修改 buildArmPath() 的腕部收窄与拇指弧线，并在 JSON 微调 elbow/wrist 留出呼吸空间。',
    focusLayer: 'mannequin',
    preset: 'bare',
  },
  {
    symptom: '衣服像“贴纸”拼在身上，衔接生硬',
    causeLayer: '服装前层 · posed-svg',
    ownerFile: 'assets/posed-sets/*.ts',
    solution: '采用整套定姿精裁蓝图替代碎片混搭，补充统一左上光源侧阴影与模糊褶皱暗谷。',
    focusLayer: 'outfitFront',
    preset: 'outfit',
  },
  {
    symptom: '折扇、油纸伞悬空或穿透衣袖',
    causeLayer: '道具模板 · Manifest 约束',
    ownerFile: 'manifests/assets.json + props.ts',
    solution: '校验 rightHandVisible / leftHandVisible 开关，在掌心 wrist 锚点绘制扣握点。',
    focusLayer: 'prop',
    preset: 'joints',
  },
  {
    symptom: '想新增一套高定款式，会动引擎代码吗？',
    causeLayer: '数据驱动注册表',
    ownerFile: 'posed-sets/ + manifests/assets.json',
    solution: '不会。新增 1 个造型文件并在 manifest 登记 allowedPoses / defaultColorway / allowProps 即可生效。',
    focusLayer: 'joints',
    preset: 'full',
  },
];
