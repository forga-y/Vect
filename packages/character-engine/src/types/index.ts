/**
 * 角色生成核心引擎统一领域模型与类型契约（零 React / UI 依赖）
 * 分层边界：
 * - Category（一级风格分类）：用户浏览与筛选的高层大类（如：现代都市、中国风、二次元）
 * - SubStyle（二级具体风格）：实际应用的视觉主题配置、默认调色板与素材兼容规则
 * - Asset（底层可复用素材）：带有唯一 ID、挂点锚点（slot/anchor）、行为标记与许可信息
 *
 * 扩展性设计（重要）：
 * - 所有素材枚举均采用 `Builtin*Id | (string & {})` 开放联合：保留现有资产智能提示的同时，
 *   后续在 `@character-data` 扩展新画风、新发型、新服装、新姿势时无需修改核心引擎类型定义。
 */

export type RenderMode = 'characterColor' | 'clayWhite' | 'lineSketch';

/** 矢量描边模式：标准墨线 / 柔和细线（二次元/韩系） / 无描边纯色块（扁平插画） */
export type OutlineMode = 'ink' | 'soft' | 'none';

export type EarStyleId = 'human' | 'elf';

export type CharacterFramingId = 'portrait' | 'figure';

export type CharacterProfileId =
  | 'global'
  | 'eastAsian'
  | 'mori'
  | 'japaneseCasual'
  | 'anime'
  | 'y2k'
  | 'flat'
  | 'koreanChic'
  | (string & {});

export type BodyBuildId = 'slender' | 'balanced' | 'hourglass' | 'broad' | 'relaxed';

export type BuiltinFaceShapeId =
  | 'classicOval'
  | 'softSquare'
  | 'friendlyRound'
  | 'melonOval'
  | 'jadeOval'
  | 'sculptedJaw'
  | 'animeVChin'
  | 'koreanSoftOval'
  | 'flatGeometric'
  | 'elfSlender';
export type FaceShapeId = BuiltinFaceShapeId | (string & {});

export type BuiltinNoseStyleId =
  | 'notionHook'
  | 'minimalCurve'
  | 'buttonDot'
  | 'straightLine'
  | 'delicateTip'
  | 'softBridge'
  | 'animePoint'
  | 'flatDot'
  | 'koreanSoftLine';
export type NoseStyleId = BuiltinNoseStyleId | (string & {});

export type BuiltinMouthStyleId =
  | 'gentleSmile'
  | 'openLaugh'
  | 'smirk'
  | 'calmLine'
  | 'catSmile'
  | 'wideGrin'
  | 'cherrySmile'
  | 'warmBean'
  | 'animeCatGrin'
  | 'animeSparkleOpen'
  | 'koreanDewyTint'
  | 'flatSimpleArc'
  | 'flatGeometricSmile'
  | 'moriSoftSmile'
  | 'y2kGlossPout';
export type MouthStyleId = BuiltinMouthStyleId | (string & {});

export type BuiltinEyeStyleId =
  | 'calmDots'
  | 'gentleSmile'
  | 'sparkleOval'
  | 'sideGlance'
  | 'relaxedLids'
  | 'wink'
  | 'wideCurious'
  | 'phoenixSlant'
  | 'crescentSmile'
  | 'almondLuminous'
  | 'sereneClear'
  | 'softDusk'
  | 'animeLuminous'
  | 'animeSharpCool'
  | 'animeStarWink'
  | 'koreanClearAegyo'
  | 'moriGentleFawn'
  | 'y2kSirenWing'
  | 'flatGeoDot'
  | 'flatGeoArc';
export type EyeStyleId = BuiltinEyeStyleId | (string & {});

export type BuiltinBrowStyleId =
  | 'naturalArc'
  | 'raisedCurious'
  | 'straightCalm'
  | 'thickNatural'
  | 'softTilt'
  | 'willowLeaf'
  | 'scholarStraight'
  | 'animeDelicate'
  | 'y2kHighArch'
  | 'flatCleanBlock';
export type BrowStyleId = BuiltinBrowStyleId | (string & {});

export type BuiltinCheekStyleId =
  | 'none'
  | 'rosy'
  | 'freckles'
  | 'warmGlow'
  | 'peachGlow'
  | 'animeSlashBlush'
  | 'koreanWaterBlush'
  | 'moriFreckleWarm';
export type CheekStyleId = BuiltinCheekStyleId | (string & {});

export type BuiltinHairStyleId =
  | 'curlyCrop'
  | 'neatPart'
  | 'bobCut'
  | 'longFlow'
  | 'highBun'
  | 'messyFringe'
  | 'wolfMullet'
  | 'slickBack'
  | 'twinBuns'
  | 'frenchCurly'
  | 'texturedQuiff'
  | 'buzzFade'
  | 'silkLong'
  | 'cloudChignon'
  | 'himeCut'
  | 'airBangsBob'
  | 'bambooHalfUp'
  | 'scholarPart'
  | 'inkCrop'
  | 'osmanthusBun'
  | 'wavyCurtain'
  | 'highSwordPonytail'
  | 'republicanWave'
  | 'sideBraided'
  | 'gentlemanTopknot'
  | 'lowPonytail'
  | 'mingSideBun'
  | 'modernMulletCrop'
  | 'moriForestWaves'
  | 'moriTwinBraids'
  | 'moriElfHalfUp'
  | 'moriFluffyBob'
  | 'jpNaturalBowl'
  | 'jpBreezyBob'
  | 'jpMessyLayered'
  | 'jpSideSweepLong'
  | 'animeTwinTails'
  | 'animeAhogeShort'
  | 'animeIdolWaves'
  | 'animeSpikyShonen'
  | 'animeHimeRolls'
  | 'y2kSpikySpaceBuns'
  | 'y2kButterflyClipLong'
  | 'y2kChunkyHighlightBob'
  | 'y2kFrostedSpikes'
  | 'flatGeoBob'
  | 'flatGeoAfro'
  | 'flatGeoSidePart'
  | 'flatGeoPonytail'
  | 'koreanSeeThroughLong'
  | 'koreanCommaPart'
  | 'koreanHushCut'
  | 'koreanSlickChignon';
export type HairStyleId = BuiltinHairStyleId | (string & {});

export type BuiltinPoseId =
  | 'standingCalm'
  | 'handOnHip'
  | 'crossedArms'
  | 'walkingStride'
  | 'pocketRelaxed'
  | 'friendlyWave'
  | 'presenting'
  | 'thinkingChin'
  | 'peaceCheer'
  | 'leaningCool';
export type PoseId = BuiltinPoseId | (string & {});

export type HandGestureId =
  | 'auto'
  | 'relaxed'
  | 'openWave'
  | 'peaceSign'
  | 'thumbsUp'
  | 'pointing'
  | 'holding'
  | 'fist';

export type ResolvedHandGesture = Exclude<HandGestureId, 'auto'> | 'pocketTucked';

export type BuiltinClothingStyleId =
  | 'crewneck'
  | 'collarShirt'
  | 'turtleneck'
  | 'cardigan'
  | 'hoodie'
  | 'stripedTee'
  | 'trenchCoat'
  | 'overall'
  | 'mockNeckJacket'
  | 'silkScarfTee'
  | 'mandarinShirt'
  | 'qipaoDress'
  | 'frogButtonCoat'
  | 'songBlazer'
  | 'zenCrossTop'
  | 'inkCardigan'
  | 'cloudCollarVest'
  | 'bambooPolo'
  | 'songBeizi'
  | 'cloudShoulderShawl'
  | 'mamianSet'
  | 'scholarRobe'
  | 'moriTieredDress'
  | 'moriLinenCardigan'
  | 'moriElfCapelet'
  | 'moriBotanicalOveralls'
  | 'jpSailorUniform'
  | 'jpCampusCardigan'
  | 'jpGakuranBlazer'
  | 'jpStripedPullover'
  | 'animeAcademyBlazer'
  | 'animeIdolStageSet'
  | 'animeMageCoat'
  | 'animeHoodedTechJacket'
  | 'y2kBabyTeeCargo'
  | 'y2kCroppedZipPleated'
  | 'y2kHalterDenim'
  | 'y2kTracksuitSet'
  | 'flatColorBlockCoat'
  | 'flatGeoSweater'
  | 'flatModDress'
  | 'flatStudioJumpsuit'
  | 'koreanTweedCropped'
  | 'koreanOversizedBlazer'
  | 'koreanKnitVestSet'
  | 'koreanSatinShirtSlacks';
export type ClothingStyleId = BuiltinClothingStyleId | (string & {});

export type BuiltinShoeStyleId =
  | 'whiteSneakers'
  | 'pennyLoafers'
  | 'boots'
  | 'clothFlats'
  | 'silkMules'
  | 'bareMinimal'
  | 'maryJaneFlats'
  | 'platformBoots'
  | 'canvasSneakers'
  | 'koreanHeelBoots'
  | 'flatGeoShoes';
export type ShoeStyleId = BuiltinShoeStyleId | (string & {});

export type BuiltinAccessoryStyleId =
  | 'none'
  | 'roundWire'
  | 'squareTortoise'
  | 'ovalVintage'
  | 'halfRim'
  | 'browlineGlasses'
  | 'tintedSun'
  | 'beret'
  | 'beanie'
  | 'headphones'
  | 'pearlStuds'
  | 'jadeHairpin'
  | 'jadeCrown'
  | 'pearlHaircomb'
  | 'floralHairClip'
  | 'silkRibbon'
  | 'jadeDrops'
  | 'tasselEarrings'
  | 'jadePendant'
  | 'leatherTote'
  | 'coffeeCup'
  | 'camera'
  | 'foldingFan'
  | 'teaCup'
  | 'bambooTote'
  | 'scrollProp'
  | 'antlerFlowerCrown'
  | 'leafWreath'
  | 'herbBasket'
  | 'canvasSchoolBag'
  | 'sakuraHairpin'
  | 'catHeadphones'
  | 'starHairClips'
  | 'idolMic'
  | 'cyberWrapShades'
  | 'starChoker'
  | 'flipPhone'
  | 'metallicMiniBag'
  | 'boldGeoGlasses'
  | 'flatGeoTote'
  | 'rimlessGoldGlasses'
  | 'clawClip'
  | 'quiltedMiniBag'
  | 'icedAmericano';
export type AccessoryStyleId = BuiltinAccessoryStyleId | (string & {});

export interface Point2D {
  x: number;
  y: number;
}

export interface BodyMetrics {
  build: BodyBuildId;
  shoulderHalf: number;
  waistHalf: number;
  hipHalf: number;
  limbScale: number;
  neckScale: number;
}

/** 声明式骨骼姿态预设契约（数据与 IK 解算器分离，支持动态注册扩展新动作） */
export interface PosePresetSpec {
  id: PoseId;
  label?: string;
  description?: string;
  pelvisShiftX: number;
  pelvisTilt: number;
  baseSpineLean: number;
  shoulderTiltOffset: number;
  /** 前臂长度覆写规则（如双臂环抱需随肩宽动态伸展） */
  forearmShoulderScaled?: boolean;
  armL: {
    upper: number;
    fore: number;
    z: 'behind' | 'front';
    gesture: ResolvedHandGesture;
    spreadWeight: number;
    /** 若指定为插兜或托腮等锚点覆写，直接对齐骨骼目标位 */
    wristTarget?: 'pocket' | 'chin';
  };
  armR: {
    upper: number;
    fore: number;
    z: 'behind' | 'front';
    gesture: ResolvedHandGesture;
    spreadWeight: number;
    wristTarget?: 'pocket' | 'chin';
  };
  legL: {
    ankleOffsetX: number;
    liftY: number;
    footAngle: number;
    kneeOutSign?: -1 | 1;
    ignoreStanceScale?: boolean;
  };
  legR: {
    ankleOffsetX: number;
    liftY: number;
    footAngle: number;
    kneeOutSign?: -1 | 1;
    ignoreStanceScale?: boolean;
  };
  propHand: 'left' | 'right';
  propMode: 'handheld' | 'crookHang';
  handBiasL?: number;
  handBiasR?: number;
  /** 自定义手型参数作用在哪一侧手掌（默认双侧） */
  customGestureTarget?: 'left' | 'right' | 'both';
}

export interface PoseRig {
  id: PoseId;
  metrics: BodyMetrics;
  pelvisCenter: Point2D;
  pelvisTilt: number;
  spineLean: number;
  neckTop: Point2D;
  neckBase: Point2D;
  headOffset: Point2D;
  headRotation: number;
  shoulderL: Point2D;
  shoulderR: Point2D;
  elbowL: Point2D;
  elbowR: Point2D;
  wristL: Point2D;
  wristR: Point2D;
  handAngleL: number;
  handAngleR: number;
  handGestureL: ResolvedHandGesture;
  handGestureR: ResolvedHandGesture;
  armsOrder: {
    left: 'behind' | 'front';
    right: 'behind' | 'front';
  };
  waistL: Point2D;
  waistR: Point2D;
  hipL: Point2D;
  hipR: Point2D;
  crotch: Point2D;
  kneeL: Point2D;
  kneeR: Point2D;
  ankleL: Point2D;
  ankleR: Point2D;
  footAngleL: number;
  footAngleR: number;
  armsOverTorso: boolean;
  propHand: 'left' | 'right';
  propAnchor: Point2D;
  propAngle: number;
  propMode: 'handheld' | 'crookHang';
}

export interface CharacterPalette {
  mode: RenderMode;
  outlineMode: OutlineMode;
  strokeScale: number;
  ink: string;
  secondaryInk: string;
  skin: string;
  skinShadow: string;
  hair: string;
  hairHighlight: string;
  clothingPrimary: string;
  clothingSecondary: string;
  shoe: string;
  accessory: string;
  glasses: string;
  strokeWidth: number;
  detailStrokeWidth: number;
}

export interface CharacterCameraSpec {
  id: CharacterFramingId;
  label: string;
  viewBox: string;
  aspectDimensionsLabel: string;
}

/** 一级风格分类配置（用于浏览筛选与分组导航，对应 categories/*.json） */
export interface CategoryConfig {
  id: string;
  name: string;
  englishName: string;
  description: string;
  order: number;
  subStyleIds: string[];
}

/** 二级具体风格视觉与骨骼规则（对应 styles/<cat>/<sub>/style.json） */
export interface StyleVisualRules {
  defaultFraming: CharacterFramingId;
  defaultRenderModes: RenderMode[];
  defaultShowGuides: boolean;
  headScale: number;
  /** 矢量描边风格：标准墨线 / 柔和细线 / 扁平无描边纯色块 */
  outlineMode?: OutlineMode;
  /** 描边粗细比例系数（默认 1.0；二次元/韩系约 0.84~0.92，扁平为 0） */
  strokeScale?: number;
  /** 默认耳部形态（如森系支持精灵尖耳 elf） */
  earStyle?: EarStyleId;
  bodyTypes: BodyBuildId[];
  poses: PoseId[];
  handGestures: HandGestureId[];
}

/** 二级具体风格默认调色板（对应 styles/<cat>/<sub>/palette.json） */
export interface StylePaletteConfig {
  skinColors: string[];
  hairColors: string[];
  clothingColors: string[];
  shoeColors: string[];
  glassesColors: string[];
  accessoryColors: string[];
  inkColors: string[];
}

/** 部位互斥或推荐搭配规则 */
export interface CompatibilityPairRule {
  sourceSlot: AssetSlotId;
  sourceId: string;
  targetSlot: AssetSlotId;
  targetIds: string[];
  reason?: string;
}

/** 二级具体风格素材兼容规则（对应 styles/<cat>/<sub>/compatibility.json） */
export interface StyleCompatibilityRules {
  faces: FaceShapeId[];
  hairs: HairStyleId[];
  eyes: EyeStyleId[];
  brows: BrowStyleId[];
  noses: NoseStyleId[];
  mouths: MouthStyleId[];
  cheeks: CheekStyleId[];
  clothings: ClothingStyleId[];
  shoes: ShoeStyleId[];
  accessories: AccessoryStyleId[];
  incompatiblePairs?: CompatibilityPairRule[];
  recommendedPairs?: CompatibilityPairRule[];
}

/** 二级具体风格完整数据契约 */
export interface SubStyleConfig {
  id: string;
  categoryId: string;
  profileId: CharacterProfileId;
  name: string;
  englishName: string;
  shortDesc: string;
  artDirection: string;
  curatorialNote: string;
  featuredBackground: string;
  recommendedSeeds: string[];
  /** 可选：用于工坊风格卡片展示的规范化默认预览参数 */
  previewTraits?: Partial<CharacterAvatarOptions>;
  visualRules: StyleVisualRules;
  palette: StylePaletteConfig;
  compatibility: StyleCompatibilityRules;
}

export type AssetSlotId =
  | 'face'
  | 'eyes'
  | 'brows'
  | 'nose'
  | 'mouth'
  | 'cheek'
  | 'hair'
  | 'clothing'
  | 'shoes'
  | 'accessories';

export type AssetAnchorId =
  | 'head'
  | 'face'
  | 'crown'
  | 'ears'
  | 'neck'
  | 'torso'
  | 'pelvis'
  | 'ankle'
  | 'propAnchor';

/** 资产行为元数据（消除核心引擎内部硬编码特定 ID 集合） */
export interface AssetBehaviorFlags {
  /** 颈部或胸前挂饰：半身特写画幅中保留显示 */
  isNeckPendant?: boolean;
  /** 手持随身器物：触发持物手势并渲染前侧手掌遮挡层 */
  triggersHoldingPose?: boolean;
  /** 半身特写中自动隐藏（如鞋履与大型手持包袋） */
  hideInPortrait?: boolean;
  /** 连衣裙/长袍类服饰在扩展独立下装时自动屏蔽下装插槽 */
  suppressesBottom?: boolean;
}

/** 资产版权与来源追溯信息 */
export interface AssetProvenance {
  source?: string;
  license?: string;
  author?: string;
}

/** 素材资源清单条目（统一描述素材定位、插槽、行为标记与所属风格归属） */
export interface AssetManifestEntry {
  id: string;
  name: string;
  slot: AssetSlotId;
  subCategory: string;
  categoryId: string;
  subStyles: string[];
  anchor: AssetAnchorId;
  tags?: string[];
  hideInPortrait?: boolean;
  behavior?: AssetBehaviorFlags;
  provenance?: AssetProvenance;
}

/** 声明式 SVG 模板资产规格（允许直接使用含 `{{token}}` 占位符的纯 SVG 字符串接入） */
export interface SvgTemplateAssetSpec {
  id: string;
  slot: AssetSlotId;
  anchor: AssetAnchorId;
  /** 若该资产分前/后层（如长发、发簪），分别提供模板 */
  backTemplate?: string;
  frontTemplate: string;
}

// ==================== 部件渲染器与服饰蓝图契约 ====================

export interface HairLayerRenderer {
  renderBack?: (palette: CharacterPalette) => string;
  renderFront: (palette: CharacterPalette) => string;
}

export interface LayeredHeadAccessoryRenderer {
  renderBack?: (palette: CharacterPalette) => string;
  renderFront?: (palette: CharacterPalette) => string;
}

export type SimpleSvgPartRenderer = (palette: CharacterPalette) => string;

export type BodyAccessoryRenderer = (rig: PoseRig, palette: CharacterPalette) => string;

export type TorsoCut =
  | 'fitted'
  | 'crop'
  | 'coat'
  | 'dress'
  | 'mandarin'
  | 'mandarinCoat'
  | 'hanfuRobe';

export type TrouserRise = 'regular' | 'lowRise' | 'wideLeg';

export interface GarmentBlueprint {
  cut: TorsoCut;
  shortSleeve?: boolean;
  hasTrousers: boolean;
  trouserRise?: TrouserRise;
  torsoFill: string;
  sleeveFill: string;
  trouserFill: string;
  coatBottom?: number;
  collarOverlay?: string;
  skirtOverlay?: (rig: PoseRig, palette: CharacterPalette) => string;
  beltOverlay?: (rig: PoseRig, palette: CharacterPalette) => string;
  details: string;
}

export type GarmentBuilder = (
  palette: CharacterPalette,
  isPortraitBust: boolean,
  metrics: BodyMetrics
) => GarmentBlueprint;

/** 角色 SVG 合成输入（与具体 UI 或路由框架无关） */
export interface CharacterAvatarOptions {
  framing?: CharacterFramingId[];
  renderMode?: RenderMode[];
  bodyType?: BodyBuildId[];
  bodyScale?: number;
  pose?: PoseId[];
  handGesture?: HandGestureId[];
  spineLean?: number;
  armSpread?: number;
  earStyle?: EarStyleId[];
  face?: FaceShapeId[];
  hair?: HairStyleId[];
  eyes?: EyeStyleId[];
  brows?: BrowStyleId[];
  nose?: NoseStyleId[];
  mouth?: MouthStyleId[];
  cheek?: CheekStyleId[];
  clothing?: ClothingStyleId[];
  shoes?: ShoeStyleId[];
  accessories?: AccessoryStyleId[];
  accessoriesProbability?: number;
  headTilt?: number;
  showGuides?: boolean;
  skinColor?: string[];
  hairColor?: string[];
  clothingColor?: string[];
  shoeColor?: string[];
  glassesColor?: string[];
  accessoryColor?: string[];
  inkColor?: string[];
}

export interface CharacterResolvedTraits {
  framing: CharacterFramingId;
  renderMode: RenderMode;
  outlineMode?: OutlineMode;
  strokeScale?: number;
  earStyle?: EarStyleId;
  bodyType: BodyBuildId;
  bodyScale: number;
  pose: PoseId;
  handGesture: HandGestureId;
  spineLean: number;
  armSpread: number;
  headTilt: number;
  showGuides: boolean;
  face: FaceShapeId;
  hair: HairStyleId;
  eyes: EyeStyleId;
  brows: BrowStyleId;
  nose: NoseStyleId;
  mouth: MouthStyleId;
  cheek: CheekStyleId;
  clothing: ClothingStyleId;
  shoes: ShoeStyleId;
  accessory: AccessoryStyleId;
  skinColor: string;
  hairColor: string;
  clothingColor: string;
  shoeColor: string;
  glassesColor: string;
  accessoryColor: string;
  inkColor: string;
}

export interface EngineRenderResult {
  viewBox: string;
  body: string;
  rig: PoseRig;
  palette: CharacterPalette;
  extra: Record<string, string>;
}

export interface ValidationIssue {
  level: 'error' | 'warning';
  code: string;
  target: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}
