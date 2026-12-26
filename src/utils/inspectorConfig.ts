import { resolvePluginDomain, type VectorDomainId } from '../lib/styleEngine/registry';
import type { ParsedStyleSchema, SvgStylePlugin } from '../types/avatar';

export type StudioStepId = 'seed' | 'traits' | 'colors' | 'export';

export interface InspectorTabMeta {
  id: StudioStepId;
  label: string;
  description: string;
}

export interface InspectorConfig {
  tabs: InspectorTabMeta[];
  traitsTabLabel: string;
  traitsSectionTitle: string;
  traitsEmptyTitle: string;
  traitsEmptyDescription: string;
  defaultStep: StudioStepId;
  hasTraitControls: boolean;
}

export interface OptionConstraintMeta {
  allowed: boolean;
  reason?: string;
}

type VectorDomain = Exclude<VectorDomainId, 'all'>;

const DOMAIN_TRAIT_META: Record<
  VectorDomain,
  { tabLabel: string; sectionTitle: string; emptyDescription: string }
> = {
  character: {
    tabLabel: '造型',
    sectionTitle: '五官、发型、服饰与姿态',
    emptyDescription: '该角色风格由确定性算法与色板驱动，可在“构图”与“色彩”面板调整。',
  },
  illustration: {
    tabLabel: '画面',
    sectionTitle: '画面构成与质感参数',
    emptyDescription: '该插画风格由确定性算法驱动，可在“构图”与“色彩”面板调整呈现。',
  },
  icon: {
    tabLabel: '符号',
    sectionTitle: '符号母题与图标配色',
    emptyDescription: '该图标风格由几何网格算法驱动，可在“构图”与“色彩”面板探索变体。',
  },
  pattern: {
    tabLabel: '纹样',
    sectionTitle: '纹样周期、密度与印墨',
    emptyDescription: '该底纹风格由无缝平铺算法生成，可在“构图”与“色彩”面板调整。',
  },
  scene: {
    tabLabel: '场景',
    sectionTitle: '场景时段与空间密度',
    emptyDescription: '该场景风格由等距或分层地形算法驱动，可在“构图”与“色彩”面板调整。',
  },
  badge: {
    tabLabel: '徽章',
    sectionTitle: '印章刻法、纹章与印泥',
    emptyDescription: '该徽章风格由对称矢量算法驱动，可在“构图”与“色彩”面板探索。',
  },
  pixel: {
    tabLabel: '点阵',
    sectionTitle: '像素矩阵与体素地貌',
    emptyDescription: '该像素风格由整数格点算法生成，可在“构图”与“色彩”面板调整。',
  },
  diagram: {
    tabLabel: '参数',
    sectionTitle: '刻度密度与系统拓扑',
    emptyDescription: '该图表风格由几何拓扑算法驱动，可在“构图”与“色彩”面板微调。',
  },
};

function resolveTraitsMeta(
  plugin: SvgStylePlugin,
  parsedSchema: ParsedStyleSchema
): { tabLabel: string; sectionTitle: string; emptyDescription: string } {
  const domain = resolvePluginDomain(plugin);
  const hasApparelOrCroquis =
    plugin.id === 'coutureCroquis' ||
    plugin.id === 'notionColor' ||
    parsedSchema.variants.some((v) => v.key === 'outfitSet' || v.key === 'clothing');

  if (domain === 'illustration' && hasApparelOrCroquis) {
    return {
      tabLabel: '造型',
      sectionTitle: '服饰、姿态、头饰与道具',
      emptyDescription: '该人物插画风格暂无额外拆件参数，可在“构图”与“色彩”面板调整。',
    };
  }

  return DOMAIN_TRAIT_META[domain] ?? {
    tabLabel: '参数',
    sectionTitle: '生成参数控制',
    emptyDescription: '该风格完全由确定性种子与画布构图参数驱动。',
  };
}

/**
 * 根据当前风格所属门类与实际 Schema 能力，生成通用且语义准确的右侧检查器标签配置。
 * - 若风格不暴露任何枚举/数值/布尔参数，则自动隐去参数页签，仅保留「构图 · 色彩 · 导出」；
 * - 若风格暴露参数，则将第 2 个页签动态命名为其领域最自然的 2 字术语（造型/画面/符号/纹样/场景/徽章/点阵/参数）。
 */
export function buildInspectorConfig(
  plugin: SvgStylePlugin,
  parsedSchema: ParsedStyleSchema
): InspectorConfig {
  const hasTraitControls =
    parsedSchema.variants.length > 0 ||
    parsedSchema.probabilities.length > 0 ||
    parsedSchema.integers.length > 0 ||
    parsedSchema.booleans.length > 0;

  const meta = resolveTraitsMeta(plugin, parsedSchema);

  const tabs: InspectorTabMeta[] = [
    { id: 'seed', label: '构图', description: '随机种子、缩放、旋转与画幅偏移' },
    ...(hasTraitControls
      ? [{ id: 'traits' as const, label: meta.tabLabel, description: meta.sectionTitle }]
      : []),
    { id: 'colors', label: '色彩', description: '画布底色、渐变方向与局部色调' },
    { id: 'export', label: '导出', description: '下载 SVG / 复制代码或收藏至本地' },
  ];

  return {
    tabs,
    traitsTabLabel: meta.tabLabel,
    traitsSectionTitle: meta.sectionTitle,
    traitsEmptyTitle: '纯粹算法生成风格',
    traitsEmptyDescription: meta.emptyDescription,
    defaultStep: hasTraitControls ? 'traits' : 'seed',
    hasTraitControls,
  };
}

/** 按「属性键名 -> 枚举值」做语境感知的中文映射，避免同名枚举（如 none）在不同属性间串义 */
const CONTEXTUAL_OPTION_LABELS: Record<string, Record<string, string>> = {
  prop: {
    none: '空手无道具',
    foldingFan: '水墨折扇',
    silkClutch: '云纹手包',
    inkParasol: '油纸花伞',
  },
  cheek: {
    none: '素净面庞',
  },
  glasses: {
    none: '不戴眼镜',
  },
  accessories: {
    none: '无额外配饰',
    camera: '挂颈复古相机',
  },
  motif: {
    camera: '取景相机',
  },
  headwear: {
    none: '不戴头饰',
  },
  density: {
    compact: '紧凑街区',
    district: '疏朗园区',
    sparse: '疏朗连线',
    dense: '高密总线',
  },
  gridSize: {
    '3x3': '3×3 网格',
    '4x4': '4×4 均分',
    '5x5': '5×5 均分',
    '6x6': '6×6 均分',
  },
  mode: {
    relief: '朱文阳刻',
    intaglio: '白文阴刻',
  },
  symmetry: {
    quad: '四象对称',
    mirror: '左右镜像',
  },
};

const GLOBAL_OPTION_LABELS: Record<string, string> = {
  // Couture Croquis
  full: '精绘成稿',
  mannequin: '素白底模',
  outfit: '服装蓝图',
  cloudCapeMamian: '玄帽云肩马面裙',
  azureFurPleat: '霁蓝皮草百褶',
  scallopMermaid: '扇贝云领鱼尾',
  mossVelvetFeather: '淡青羽绒蓬裙',
  contrapposto: '反姿势 S 曲线',
  serenePoise: '端庄静立正面',
  gracefulHold: '曲肘持物立姿',
  inkGold: '玄墨描金',
  azureIvory: '霁蓝象牙',
  noirIce: '墨曜冰蓝',
  mossBlush: '苔绿藕粉',
  cinnabarMist: '朱砂云雾',
  jadeMist: '青玉烟岚',
  wideBrimHat: '玄黑宽檐礼帽',
  waveBob: '复古波浪短发',
  sideUpdo: '古典偏低发髻',
  bobGinger: '摩登橘棕鲍伯',
  hairpinChignon: '新中式玉簪云髻',
  pearlHeadband: '珍珠发箍长卷',
  silkEmbroideredFlat: '新中式云纹绣履',
  stilettoPump: '细跟尖头高跟鞋',
  maryJaneBlock: '复古玛丽珍方头鞋',
  ankleBoot: '极简及踝短靴',
  strappySandal: '绕踝细带高跟凉鞋',
  foldingFan: '文人折扇',
  silkClutch: '云纹手包',
  inkParasol: '油纸花伞',

  // Icons: Geometric Glyph & Soft Duotone
  cobaltGrid: '钴蓝网格',
  inkWarm: '墨暖纸白',
  pineStudio: '松绿画室',
  monoDraft: '极简墨稿',
  compass: '指南针',
  camera: '取景相机',
  hourglass: '计时沙漏',
  prism: '光学棱镜',
  lamp: '几何台灯',
  waveOrb: '波动球体',
  cobaltSoft: '柔雾钴蓝',
  sageClay: '鼠尾陶土',
  plumMist: '暮梅薄雾',
  ochreSlate: '赭石岩灰',
  folder: '文档目录',
  audio: '声波脉冲',
  layers: '叠层卡片',
  bookmark: '折角书签',
  shield: '秩序盾徽',
  bolt: '瞬态闪电',

  // Patterns & Illustrations
  mineral: '矿物原色',
  terracotta: '赤陶暖砖',
  nordic: '北欧冷灰',
  obsidian: '曜黑金线',
  cobaltRose: '钴蓝玫红叠印',
  forestPrint: '松绿橙墨',
  inkDuplex: '黑金双色版',
  apricotInk: '杏黄墨青',
  primaryClassic: '经典红黄蓝',
  coastalPrint: '海岸版画',
  warmGallery: '暖调展厅',
  monoConstruct: '单色构成',
  balanced: '均衡构成',
  layered: '叠压节奏',
  minimal: '极简留白',
  terracottaMorning: '晨光陶罐',
  sageStudio: '鼠尾画室',
  cobaltNoon: '正午钴蓝',
  alpineMist: '高山云雾',
  duskDesert: '暮色沙丘',
  mossValley: '苔藓幽谷',
  slateNocturne: '岩板夜曲',
  calm: '平缓丘陵',
  rolling: '绵延波谷',
  dramatic: '险峻峰脊',

  // Scenes
  morningSlate: '晨曦石板',
  warmStudio: '暖阳画室',
  nightHarbor: '夜港霓虹',
  dawnMist: '破晓薄雾',
  duneOchre: '大漠赭沙',
  jadeValley: '翠玉幽谷',
  twilightInk: '暮色青墨',

  // Badges
  cinnabar: '传统朱砂',
  imperialBlue: '青花蓝印',
  pineInk: '松烟徽墨',
  mineralGreen: '石青石绿',
  heritageGold: '古典金徽',
  royalCobalt: '皇家钴蓝',
  ivoryPress: '象牙凸版',
  crimsonGuild: '绯红行会',
  star: '八芒星徽',
  diamond: '菱钻印记',
  chevron: '双翼绶带',
  sunburst: '日光辐射',

  // Pixel
  cobaltBot: '钴蓝机甲',
  amberBug: '琥珀甲虫',
  forestSlime: '森林软泥',
  nightArcade: '暗夜街机',
  terraPixel: '绿地浮岛',
  iceVoxel: '极地冰川',
  sandVoxel: '沙丘方舟',

  // Diagrams
  blueprint: '工程蓝图',
  darkRadar: '暗夜雷达',
  brassGauge: '黄铜星盘',
  cleanSlate: '净白总线',
  emeraldPcb: '翠绿电路',
  obsidianBus: '曜黑总线',

  // Characters & Notion Color
  characterColor: '精绘彩稿',
  clayWhite: '素白雕像',
  lineSketch: '纯净墨线',
  standingCalm: '自然立姿',
  handOnHip: '单手叉腰',
  crossedArms: '双臂环抱',
  walkingStride: '迈步前行',
  pocketRelaxed: '插兜松弛',
  friendlyWave: '抬手致意',
  presenting: '侧身展示',
  thinkingChin: '托腮思考',
  peaceCheer: '活力比耶',
  leaningCool: '微斜倚立',
  auto: '随姿态默认',
  relaxed: '自然舒展',
  openWave: '张开挥手',
  peaceSign: '比耶手势',
  thumbsUp: '竖大拇指',
  pointing: '指尖引导',
  holding: '握持器物',
  fist: '轻握拳头',
  classicOval: '经典鹅蛋',
  softSquare: '利落方颌',
  friendlyRound: '温润圆脸',
  melonOval: '东方瓜子脸',
  notionHook: 'Notion 勾鼻',
  minimalCurve: '极简弧鼻',
  buttonDot: '小巧鼻尖',
  straightLine: '直线鼻梁',
  delicateTip: '秀气细鼻',
  gentleSmile: '微笑弧度',
  openLaugh: '开怀大笑',
  smirk: '自信挑笑',
  calmLine: '沉静平唇',
  catSmile: '猫系笑颜',
  wideGrin: '灿烂阔笑',
  cherrySmile: '花瓣微醺',
  calmDots: '极简黑瞳',
  sparkleOval: '高光圆瞳',
  sideGlance: '侧目神态',
  relaxedLids: '慵懒半睁',
  wink: '单眼眨眼',
  wideCurious: '好奇亮眼',
  phoenixSlant: '丹凤微挑',
  crescentSmile: '月牙笑眼',
  naturalArc: '自然弯眉',
  raisedCurious: '挑眉神态',
  straightCalm: '平直雾眉',
  thickNatural: '浓密英气',
  thickEditorial: '浓密英气眉',
  softTilt: '柔斜眉形',
  willowLeaf: '柳叶细眉',
  scholarStraight: '清朗剑眉',
  rosy: '粉润腮红',
  freckles: '雀斑细节',
  warmGlow: '暖杏颊彩',
  peachGlow: '水蜜桃微醺',
  curlyCrop: '卷发短裁',
  neatPart: '利落偏分',
  bobCut: '齐颈波波头',
  longFlow: '柔顺披肩长发',
  highBun: '高丸子盘发',
  messyFringe: '率性碎刘海',
  wolfMullet: '层次狼尾',
  slickBack: '背头油头',
  twinBuns: '双丸子头',
  silkLong: '黑长直披肩',
  cloudChignon: '新中式低发髻',
  himeCut: '柔美公主切',
  airBangsBob: '空气刘海短发',
  bambooHalfUp: '清雅半扎发',
  scholarPart: '东方温润偏分',
  inkCrop: '清爽碎盖',
  crewneck: '经典圆领卫衣',
  collarShirt: '翻领牛津衬衫',
  turtleneck: '高领极简毛衣',
  cardigan: '针织开衫内搭',
  hoodie: '抽绳连帽卫衣',
  stripedTee: '海魂条纹衫',
  trenchCoat: '英伦翻领风衣',
  overall: '工装背带装',
  mandarinShirt: '亚麻立领盘扣衫',
  qipaoDress: '改良斜襟立领裙',
  frogButtonCoat: '立领盘扣长衫',
  songBlazer: '暗门襟胸针西装',
  zenCrossTop: '素雅交领短袖',
  inkCardigan: '东方针织开衫',
  whiteSneakers: '极简小白鞋',
  pennyLoafers: '乐福皮鞋',
  boots: '切尔西短靴',
  clothFlats: '新中式布履',
  silkMules: '缎面穆勒鞋',
  bareMinimal: '素足光脚',
  roundWire: '极细圆框眼镜',
  squareTortoise: '琥珀方框眼镜',
  ovalVintage: '复古椭圆镜框',
  halfRim: '半框文人眼镜',
  tintedSun: '彩色墨镜',
  beret: '法式贝雷帽',
  beanie: '针织冷帽',
  headphones: '头戴式耳机',
  pearlStuds: '珍珠耳钉',
  jadeHairpin: '玉簪发饰',
  jadeDrops: '玉珠耳坠',
  leatherTote: '皮质托特包',
  coffeeCup: '手捧咖啡杯',
  cameraBag: '复古挂颈相机',
  teaCup: '青瓷茶盏',
  bambooTote: '素麻编织袋',
};

/** 结合属性上下文返回枚举值的中文标签 */
export function getSchemaOptionLabel(traitKey: string, optionValue: string): string | undefined {
  return CONTEXTUAL_OPTION_LABELS[traitKey]?.[optionValue] ?? GLOBAL_OPTION_LABELS[optionValue];
}

/** 读取生成器通过 extra() 返回的动态隐藏属性列表（如半身特写下的 shoes、全遮手造型下的 prop） */
export function getHiddenTraits(resolvedExtra?: Record<string, unknown>): Set<string> {
  const raw = resolvedExtra?.hiddenTraits;
  if (!Array.isArray(raw)) return new Set();
  return new Set(raw.filter((item): item is string => typeof item === 'string'));
}

/** 读取生成器通过 extra() 返回的通用选项约束元数据 */
export function getOptionConstraint(
  resolvedExtra: Record<string, unknown>,
  traitKey: string,
  optionValue: string
): OptionConstraintMeta | undefined {
  const allConstraints = resolvedExtra?.optionConstraints;
  if (!allConstraints || typeof allConstraints !== 'object') return undefined;
  const traitMap = (allConstraints as Record<string, unknown>)[traitKey];
  if (!traitMap || typeof traitMap !== 'object') return undefined;
  const entry = (traitMap as Record<string, unknown>)[optionValue];
  if (!entry || typeof entry !== 'object') return undefined;
  const allowed = (entry as { allowed?: unknown }).allowed;
  if (typeof allowed !== 'boolean') return undefined;
  const reason = (entry as { reason?: unknown }).reason;
  return {
    allowed,
    reason: typeof reason === 'string' ? reason : undefined,
  };
}

/** 在拥有骨骼能力的风格中，由画布顶部视口条承接而非右侧参数表重复罗列的视口级控制项 */
export const RIG_VIEWPORT_CONTROL_KEYS = new Set([
  'renderMode',
  'viewMode',
  'showGuides',
  'showRigJoints',
]);

export interface RigSocketSnapshot {
  id: string;
  label: string;
  visible: boolean;
  boundAsset?: string;
}

export interface RigBindingSnapshot {
  rigId: string;
  poseId: string;
  poseLabel: string;
  bodySpec: string;
  sockets: RigSocketSnapshot[];
  occupiedZones: string[];
  occludedBodyZones: string[];
}

/** 解析生成器通过 extra().rigBinding 返回的骨骼与挂点实时绑定快照 */
export function parseRigBinding(
  resolvedExtra?: Record<string, unknown>
): RigBindingSnapshot | null {
  const raw = resolvedExtra?.rigBinding;
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<RigBindingSnapshot>;
  if (typeof candidate.rigId !== 'string' || !Array.isArray(candidate.sockets)) {
    return null;
  }

  const sockets: RigSocketSnapshot[] = candidate.sockets
    .filter((s): s is RigSocketSnapshot => Boolean(s && typeof s.id === 'string' && typeof s.label === 'string'))
    .map((s) => ({
      id: s.id,
      label: s.label,
      visible: s.visible !== false,
      boundAsset: typeof s.boundAsset === 'string' ? s.boundAsset : undefined,
    }));

  if (sockets.length === 0) return null;

  return {
    rigId: candidate.rigId,
    poseId: typeof candidate.poseId === 'string' ? candidate.poseId : '',
    poseLabel: typeof candidate.poseLabel === 'string' ? candidate.poseLabel : '',
    bodySpec: typeof candidate.bodySpec === 'string' ? candidate.bodySpec : '',
    sockets,
    occupiedZones: Array.isArray(candidate.occupiedZones)
      ? candidate.occupiedZones.filter((z): z is string => typeof z === 'string')
      : [],
    occludedBodyZones: Array.isArray(candidate.occludedBodyZones)
      ? candidate.occludedBodyZones.filter((z): z is string => typeof z === 'string')
      : [],
  };
}
