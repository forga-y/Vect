import { HANDHELD_PROP_IDS, NECK_PENDANT_IDS } from '../layers/order';
import { getPosePresetSpec, listRegisteredPosePresets } from '../pose/posePresets';
import type {
  AccessoryStyleId,
  AssetManifestEntry,
  AssetSlotId,
  BodyAccessoryRenderer,
  BrowStyleId,
  CategoryConfig,
  CharacterPalette,
  CheekStyleId,
  ClothingStyleId,
  EarStyleId,
  EyeStyleId,
  FaceShapeId,
  GarmentBuilder,
  HairLayerRenderer,
  HairStyleId,
  LayeredHeadAccessoryRenderer,
  MouthStyleId,
  NoseStyleId,
  PoseId,
  PosePresetSpec,
  PoseRig,
  ShoeStyleId,
  SimpleSvgPartRenderer,
  SubStyleConfig,
  SvgTemplateAssetSpec,
} from '../types';

export type ShoePartRenderer = (rig: PoseRig, palette: Parameters<SimpleSvgPartRenderer>[0]) => string;

export interface PartRendererBundle {
  neck: (
    palette: CharacterPalette,
    neckTop?: { x: number; y: number },
    neckBase?: { x: number; y: number },
    neckScale?: number
  ) => string;
  ears: (palette: CharacterPalette, earStyle?: EarStyleId) => string;
  faces: Partial<Record<FaceShapeId, SimpleSvgPartRenderer>>;
  cheeks: Partial<Record<CheekStyleId, SimpleSvgPartRenderer>>;
  eyes: Partial<Record<EyeStyleId, SimpleSvgPartRenderer>>;
  brows: Partial<Record<BrowStyleId, SimpleSvgPartRenderer>>;
  noses: Partial<Record<NoseStyleId, SimpleSvgPartRenderer>>;
  mouths: Partial<Record<MouthStyleId, SimpleSvgPartRenderer>>;
  hairs: Partial<Record<HairStyleId, HairLayerRenderer>>;
  clothings: Partial<Record<ClothingStyleId, GarmentBuilder>>;
  shoes: Partial<Record<ShoeStyleId, SimpleSvgPartRenderer>>;
  shoesPositioner?: (
    style: ShoeStyleId,
    rig: PoseRig,
    palette: Parameters<SimpleSvgPartRenderer>[0]
  ) => string;
  hairOrnaments: Partial<Record<AccessoryStyleId, LayeredHeadAccessoryRenderer>>;
  headwearAndGlasses: Partial<Record<AccessoryStyleId, SimpleSvgPartRenderer>>;
  bodyAccessories: Partial<Record<AccessoryStyleId, BodyAccessoryRenderer>>;
}

/**
 * 角色引擎统一注册中心（Registry）
 * 设计边界：
 * - 核心引擎不硬编码任何具体风格与 SVG 路径，全部通过此注册表由外部数据包（style-characters）注入；
 * - 支持 Hybrid 双轨素材接入：TypeScript 参数化组件（renderers） + 声明式 SVG Token 模板（svgTemplates）；
 * - 统一索引 Manifest 行为标记与 Pose 预设，消除核心引擎内部 ID 特判。
 */
export class CharacterEngineRegistry {
  private categories = new Map<string, CategoryConfig>();
  private subStyles = new Map<string, SubStyleConfig>();
  private manifest: AssetManifestEntry[] = [];
  private manifestIndex = new Map<string, AssetManifestEntry>();
  private svgTemplates = new Map<string, SvgTemplateAssetSpec>();
  private poseSpecs = new Map<string, PosePresetSpec>();
  private renderers: PartRendererBundle;

  constructor(initial?: {
    categories?: CategoryConfig[];
    subStyles?: SubStyleConfig[];
    manifest?: AssetManifestEntry[];
    posePresets?: PosePresetSpec[];
    svgTemplates?: SvgTemplateAssetSpec[];
    renderers: PartRendererBundle;
  }) {
    this.renderers = initial?.renderers ?? {
      neck: () => '',
      ears: () => '',
      faces: {},
      cheeks: {},
      eyes: {},
      brows: {},
      noses: {},
      mouths: {},
      hairs: {},
      clothings: {},
      shoes: {},
      hairOrnaments: {},
      headwearAndGlasses: {},
      bodyAccessories: {},
    };
    if (initial?.categories) {
      initial.categories.forEach((c) => this.registerCategory(c));
    }
    if (initial?.subStyles) {
      initial.subStyles.forEach((s) => this.registerSubStyle(s));
    }
    if (initial?.manifest) {
      this.registerManifest(initial.manifest);
    }
    if (initial?.posePresets) {
      initial.posePresets.forEach((p) => this.registerPosePreset(p));
    }
    if (initial?.svgTemplates) {
      initial.svgTemplates.forEach((t) => this.registerSvgTemplateAsset(t));
    }
  }

  registerCategory(category: CategoryConfig): void {
    this.categories.set(category.id, category);
  }

  registerSubStyle(subStyle: SubStyleConfig): void {
    this.subStyles.set(subStyle.id, subStyle);
  }

  registerManifest(entries: AssetManifestEntry[]): void {
    this.manifest = [...this.manifest, ...entries];
    for (const entry of entries) {
      this.manifestIndex.set(`${entry.slot}:${entry.id}`, entry);
    }
  }

  /** 注册声明式骨骼姿态规格 */
  registerPosePreset(spec: PosePresetSpec): void {
    this.poseSpecs.set(spec.id, spec);
  }

  /** 解析骨骼姿态规格（优先读取 Registry 覆写，回退至全局内置预设池） */
  getPoseSpec(poseId: PoseId): PosePresetSpec {
    return this.poseSpecs.get(poseId) ?? getPosePresetSpec(poseId);
  }

  getAllPoseSpecs(): PosePresetSpec[] {
    const merged = new Map<string, PosePresetSpec>(
      listRegisteredPosePresets().map((spec) => [spec.id, spec])
    );
    for (const [id, spec] of this.poseSpecs.entries()) {
      merged.set(id, spec);
    }
    return Array.from(merged.values());
  }

  /** 注册声明式 SVG Token 模板素材（B 类低代码接入通道） */
  registerSvgTemplateAsset(spec: SvgTemplateAssetSpec): void {
    this.svgTemplates.set(`${spec.slot}:${spec.id}`, spec);
  }

  getSvgTemplateSpec(slot: AssetSlotId, id: string): SvgTemplateAssetSpec | undefined {
    return this.svgTemplates.get(`${slot}:${id}`);
  }

  getManifestEntry(slot: AssetSlotId, id: string): AssetManifestEntry | undefined {
    return this.manifestIndex.get(`${slot}:${id}`);
  }

  /** 判定配饰是否为胸前/颈部挂饰（优先读取 Manifest behavior 元数据，兼容回退旧集合） */
  isNeckPendantAsset(id: string): boolean {
    const entry = this.getManifestEntry('accessories', id);
    if (entry?.behavior?.isNeckPendant !== undefined) {
      return entry.behavior.isNeckPendant;
    }
    return NECK_PENDANT_IDS.has(id);
  }

  /** 判定配饰/器物是否触发持物手型与前侧手掌遮挡层（数据驱动，零引擎 ID 硬编码） */
  doesAssetTriggerHolding(slot: AssetSlotId, id: string): boolean {
    const entry = this.getManifestEntry(slot, id);
    if (entry?.behavior?.triggersHoldingPose !== undefined) {
      return entry.behavior.triggersHoldingPose;
    }
    return slot === 'accessories' && HANDHELD_PROP_IDS.has(id);
  }

  getCategories(): CategoryConfig[] {
    return Array.from(this.categories.values()).sort((a, b) => a.order - b.order);
  }

  getCategory(id: string): CategoryConfig | undefined {
    return this.categories.get(id);
  }

  getSubStyles(): SubStyleConfig[] {
    return Array.from(this.subStyles.values());
  }

  getSubStylesByCategory(categoryId: string): SubStyleConfig[] {
    return this.getSubStyles().filter((s) => s.categoryId === categoryId);
  }

  getSubStyle(id: string): SubStyleConfig | undefined {
    return this.subStyles.get(id);
  }

  getManifest(): AssetManifestEntry[] {
    return this.manifest;
  }

  getRenderers(): PartRendererBundle {
    return this.renderers;
  }

  hasRendererForAsset(slot: AssetSlotId, id: string): boolean {
    if (this.svgTemplates.has(`${slot}:${id}`)) {
      return true;
    }
    switch (slot) {
      case 'face':
        return Boolean(this.renderers.faces[id as FaceShapeId]);
      case 'eyes':
        return Boolean(this.renderers.eyes[id as EyeStyleId]);
      case 'brows':
        return Boolean(this.renderers.brows[id as BrowStyleId]);
      case 'nose':
        return Boolean(this.renderers.noses[id as NoseStyleId]);
      case 'mouth':
        return Boolean(this.renderers.mouths[id as MouthStyleId]);
      case 'cheek':
        return id === 'none' || Boolean(this.renderers.cheeks[id as CheekStyleId]);
      case 'hair':
        return Boolean(this.renderers.hairs[id as HairStyleId]);
      case 'clothing':
        return Boolean(this.renderers.clothings[id as ClothingStyleId]);
      case 'shoes':
        return Boolean(this.renderers.shoes[id as ShoeStyleId]);
      case 'accessories':
        return (
          id === 'none' ||
          Boolean(this.renderers.hairOrnaments[id as AccessoryStyleId]) ||
          Boolean(this.renderers.headwearAndGlasses[id as AccessoryStyleId]) ||
          Boolean(this.renderers.bodyAccessories[id as AccessoryStyleId])
        );
      default:
        return false;
    }
  }
}
