/**
 * 角色资产枚举与 Manifest 契约
 * 扩展性说明：所有素材 ID 均采用 `Builtin*Id | (string & {})` 开放联合，
 * 在数据层新增素材时无需修改核心引擎类型定义。
 */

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
