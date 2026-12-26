import {
  SvgDefsRegistry,
  assembleSvgDocument,
  escapeXml,
  renderSceneGraph,
  toSvgDataUri,
  type SceneNode,
  type SeededPrng,
  type VectorCreateResult,
  type VectorFrameOptions,
} from '@vectorkit/vector-core';
import manifestJson from './manifests/assets.json';
import rigJson from './rigs/croquis-10h.json';
import { registerCoutureDefs } from './assets/patterns/defs';
import { POSED_OUTFIT_REGISTRY } from './assets/posed-sets';
import { renderHeadwearTemplate } from './assets/templates/headwear';
import { renderPropTemplate } from './assets/templates/props';
import { renderShoeTemplate } from './assets/templates/shoes';
import { ALL_COUTURE_COLORWAYS, COUTURE_COLORWAYS } from './palettes';
import {
  renderCroquisHead,
  renderDraftGuides,
  renderRigJointOverlay,
  renderUnifiedMannequin,
} from './rigRenderer';
import type {
  CoutureColorwayId,
  CoutureCroquisOptions,
  CoutureHeadwearId,
  CoutureManifest,
  CoutureOutfitSetId,
  CouturePoseId,
  CouturePropId,
  CoutureRigSpec,
  CoutureShoeId,
  CoutureViewMode,
  OutfitManifestEntry,
  OutfitRenderContext,
} from './types';

/**
 * 数据驱动高定水墨插画组装引擎（零具体服装硬编码分支）
 *
 * 运行时流程：
 * 1. 读取 rigs/croquis-10h.json（素体骨骼协议）与 manifests/assets.json（资产绑定协议）；
 * 2. 选择整套定姿服装 outfitSet，并根据 allowedPoses / compatibleHeadwear / allowProps + handVisible 自动裁剪合法搭配；
 * 3. 按固定 Z 轴层级组装：纸底 → 水彩底斑 → 后道具 → 服装后层 → 后发/帽檐 → 无缝白模素体 → 头部 → 服装前层 → 前发/头饰 → 前道具 → 纸纤维颗粒。
 */

const RIG_SPEC = rigJson as unknown as CoutureRigSpec;
const MANIFEST = manifestJson as unknown as CoutureManifest;

function hasZoneConflict(
  occupiedZones: string[] | undefined,
  requiresClearZones: string[] | undefined
): boolean {
  if (!occupiedZones?.length || !requiresClearZones?.length) return false;
  return requiresClearZones.some((zone) => occupiedZones.includes(zone));
}

function isHeadwearCompatible(
  entry: OutfitManifestEntry,
  headwearId: CoutureHeadwearId
): boolean {
  if (!entry.compatibleHeadwear.includes(headwearId)) return false;
  const meta = MANIFEST.headwear.find((h) => h.id === headwearId);
  if (!meta) return false;
  return !hasZoneConflict(entry.occupiedZones, meta.requiresClearZones);
}

function isPropCompatibleWithPose(
  entry: OutfitManifestEntry,
  poseId: CouturePoseId,
  propId: CouturePropId
): boolean {
  if (!entry.allowProps.includes(propId)) return false;
  const meta = MANIFEST.props.find((p) => p.id === propId);
  if (!meta) return false;
  if (hasZoneConflict(entry.occupiedZones, meta.requiresClearZones)) return false;
  if (meta.requiresHand === 'right' && !entry.rightHandVisible) return false;
  if (meta.requiresHand === 'left' && !entry.leftHandVisible) return false;
  if (Array.isArray(meta.allowedPoses) && !meta.allowedPoses.includes(poseId)) return false;
  return true;
}

function getPoseLabel(poseId: CouturePoseId): string {
  return RIG_SPEC.poses[poseId]?.label ?? poseId;
}

function resolveProp(
  entry: OutfitManifestEntry,
  poseId: CouturePoseId,
  explicit: CouturePropId[] | undefined,
  prng: SeededPrng
): CouturePropId {
  const validProps = entry.allowProps.filter((propId) =>
    isPropCompatibleWithPose(entry, poseId, propId)
  );

  if (validProps.length === 0) return 'none';

  if (explicit && explicit.length > 0) {
    const matched = explicit.find((p) => validProps.includes(p));
    return matched ?? 'none';
  }

  // 未指定时保持编辑册克制感：大多数种子纯净空手，其余在当前姿态允许的道具中随机
  const nonEmptyProps = validProps.filter((p) => p !== 'none');
  if (nonEmptyProps.length === 0) return 'none';
  const pool: CouturePropId[] = ['none', 'none', 'none', ...nonEmptyProps];
  return prng.pick(pool, 'none');
}

function buildOptionConstraints(
  entry: OutfitManifestEntry,
  poseId: CouturePoseId,
  poseLocked: boolean
): Record<string, Record<string, { allowed: boolean; reason?: string }>> {
  const poseConstraints: Record<string, { allowed: boolean; reason?: string }> = {};
  for (const pid of Object.keys(RIG_SPEC.poses) as CouturePoseId[]) {
    const allowed = entry.allowedPoses.includes(pid);
    poseConstraints[pid] = allowed
      ? { allowed: true }
      : { allowed: false, reason: '当前高定服装版型暂不支持该姿态' };
  }

  const headwearConstraints: Record<string, { allowed: boolean; reason?: string }> = {};
  for (const hw of MANIFEST.headwear) {
    const allowed = isHeadwearCompatible(entry, hw.id);
    const zoneConflict = hasZoneConflict(entry.occupiedZones, hw.requiresClearZones);
    headwearConstraints[hw.id] = allowed
      ? { allowed: true }
      : {
          allowed: false,
          reason: zoneConflict ? '与当前服饰背部立领空间冲突' : '与当前服饰领廓冲突',
        };
  }

  const shoeConstraints: Record<string, { allowed: boolean; reason?: string }> = {};
  for (const shoe of MANIFEST.shoes) {
    const allowed = entry.compatibleShoes.includes(shoe.id);
    shoeConstraints[shoe.id] = allowed
      ? { allowed: true }
      : { allowed: false, reason: '与当前高定礼服/廓形风格不适配' };
  }

  const propConstraints: Record<string, { allowed: boolean; reason?: string }> = {};
  for (const propMeta of MANIFEST.props) {
    const inOutfit = entry.allowProps.includes(propMeta.id);
    const zoneConflict = hasZoneConflict(entry.occupiedZones, propMeta.requiresClearZones);
    const handOk =
      propMeta.requiresHand === null ||
      (propMeta.requiresHand === 'right' && entry.rightHandVisible) ||
      (propMeta.requiresHand === 'left' && entry.leftHandVisible);

    if (zoneConflict) {
      propConstraints[propMeta.id] = {
        allowed: false,
        reason: '该道具将穿透当前服饰大型背部立领区域',
      };
      continue;
    }

    if (!inOutfit || !handOk) {
      propConstraints[propMeta.id] = {
        allowed: false,
        reason: '当前服饰遮蔽对应手部，不可挂载',
      };
      continue;
    }

    const poseOk = propMeta.allowedPoses.includes(poseId);
    const hasOutfitCompatiblePose = propMeta.allowedPoses.some((p) =>
      entry.allowedPoses.includes(p)
    );
    if (!hasOutfitCompatiblePose) {
      propConstraints[propMeta.id] = {
        allowed: false,
        reason: '当前服饰支持的姿态与该道具不匹配',
      };
      continue;
    }

    if (!poseOk) {
      const requiredLabels = propMeta.allowedPoses
        .filter((p) => entry.allowedPoses.includes(p))
        .map(getPoseLabel)
        .join(' / ');
      propConstraints[propMeta.id] = poseLocked
        ? { allowed: false, reason: `当前姿态不合拍，需切换为「${requiredLabels}」` }
        : { allowed: true, reason: `选择后将自动切换为「${requiredLabels}」` };
      continue;
    }

    propConstraints[propMeta.id] = { allowed: true };
  }

  return {
    pose: poseConstraints,
    headwear: headwearConstraints,
    shoes: shoeConstraints,
    prop: propConstraints,
  };
}

function buildHiddenTraits(
  optionConstraints: Record<string, Record<string, { allowed: boolean; reason?: string }>>
): string[] {
  const hidden: string[] = [];
  const allowedProps = Object.entries(optionConstraints.prop ?? {}).filter(
    ([, c]) => c.allowed
  );
  if (allowedProps.every(([id]) => id === 'none')) {
    hidden.push('prop');
  }
  return hidden;
}

export function createCoutureCroquis(ctxInput: {
  prng: SeededPrng;
  options: Partial<CoutureCroquisOptions> & VectorFrameOptions;
  defs?: SvgDefsRegistry;
}): VectorCreateResult {
  const { prng, options, defs: externalDefs } = ctxInput;
  const defs = externalDefs ?? new SvgDefsRegistry('cq');
  const { width, height } = RIG_SPEC.viewBox;

  // 1. 选定整套定姿高定造型（outfitSet）
  const outfitIds = MANIFEST.outfitSets.map((o) => o.id);
  const explicitOutfits = (options.outfitSet ?? []).filter((id) => outfitIds.includes(id));
  const pickedOutfitId =
    explicitOutfits.length > 0
      ? prng.pick(explicitOutfits, outfitIds[0])
      : prng.pick(outfitIds, outfitIds[0]);
  const outfitEntry =
    MANIFEST.outfitSets.find((o) => o.id === pickedOutfitId) ?? MANIFEST.outfitSets[0];

  // 2. 校验允许姿态（allowedPoses），并在未锁定姿态但显式选择道具时自动匹配合法持物姿态
  const validExplicitPoses = (options.pose ?? []).filter((p) =>
    outfitEntry.allowedPoses.includes(p)
  );
  const poseLocked = validExplicitPoses.length > 0;

  let poseCandidatePool = outfitEntry.allowedPoses;
  if (!poseLocked && options.prop && options.prop.length > 0) {
    const requestedPropMeta = MANIFEST.props.find((p) => options.prop?.includes(p.id));
    if (
      requestedPropMeta &&
      !hasZoneConflict(outfitEntry.occupiedZones, requestedPropMeta.requiresClearZones)
    ) {
      const intersection = outfitEntry.allowedPoses.filter((p) =>
        requestedPropMeta.allowedPoses.includes(p)
      );
      if (intersection.length > 0) {
        poseCandidatePool = intersection;
      }
    }
  }

  const poseId: CouturePoseId = poseLocked
    ? prng.pick(validExplicitPoses, outfitEntry.allowedPoses[0])
    : prng.pick(poseCandidatePool, 'contrapposto');
  const rig = RIG_SPEC.poses[poseId] ?? RIG_SPEC.poses.contrapposto;

  // 3. 色盘解析：未指定时采用造型策展默认色盘（defaultColorway），确保任意种子皆有画册质感
  const validColorways = (options.colorway ?? []).filter((c) => ALL_COUTURE_COLORWAYS.includes(c));
  const colorwayId: CoutureColorwayId =
    validColorways.length > 0
      ? prng.pick(validColorways, outfitEntry.defaultColorway)
      : outfitEntry.defaultColorway;
  const palette = COUTURE_COLORWAYS[colorwayId] ?? COUTURE_COLORWAYS[outfitEntry.defaultColorway];

  // 4. 头饰与鞋履解析：严格限制于造型兼容清单与空间安全区规则
  const validHeadwear = (options.headwear ?? []).filter((h) =>
    isHeadwearCompatible(outfitEntry, h)
  );
  const headwearId: CoutureHeadwearId =
    validHeadwear.length > 0
      ? prng.pick(validHeadwear, outfitEntry.defaultHeadwear)
      : outfitEntry.defaultHeadwear;

  const validShoes = (options.shoes ?? []).filter((s) =>
    outfitEntry.compatibleShoes.includes(s)
  );
  const shoeId: CoutureShoeId =
    validShoes.length > 0
      ? prng.pick(validShoes, outfitEntry.defaultShoe)
      : outfitEntry.defaultShoe;

  // 5. 道具解析：严格校验 outfit allowProps + 手部可见性 + JSON allowedPoses 姿态协议
  const propId = resolveProp(outfitEntry, poseId, options.prop, prng);

  // 6. 视口模式、内部微缩槽位与宣纸材质参数
  const previewSlot = options.previewSlot;
  const rawViewMode = Array.isArray(options.viewMode) ? options.viewMode[0] : undefined;
  const viewMode: CoutureViewMode =
    previewSlot === 'pose'
      ? 'mannequin'
      : rawViewMode === 'mannequin' || rawViewMode === 'outfit'
        ? rawViewMode
        : 'full';
  const showRigJoints = !previewSlot && options.showRigJoints === true;
  const inkWeight = typeof options.inkWeight === 'number' ? options.inkWeight : 1.7;
  const grainStrength = previewSlot
    ? 0
    : typeof options.grainOpacity === 'number'
      ? options.grainOpacity
      : 9;
  const handDrawnInk = previewSlot ? false : options.handDrawnInk !== false;
  const showWash = previewSlot ? false : options.showWatercolorWash !== false;
  const showGuides = previewSlot
    ? false
    : options.showCroquisLines === true || viewMode === 'mannequin';

  // 若处于 prop 微缩预览且显式请求了具体道具，确保使用可展示该道具的合法姿态与手部可见状态
  let activePoseId = poseId;
  let activePropId = propId;
  if (previewSlot === 'prop' && options.prop && options.prop.length > 0) {
    const reqPropId = options.prop[0];
    const reqPropMeta = MANIFEST.props.find((p) => p.id === reqPropId);
    if (reqPropMeta) {
      activePropId = reqPropId;
      if (reqPropMeta.allowedPoses.length > 0 && !reqPropMeta.allowedPoses.includes(activePoseId)) {
        activePoseId = reqPropMeta.allowedPoses[0];
      }
    }
  }
  const activeRig = RIG_SPEC.poses[activePoseId] ?? rig;

  const ids = registerCoutureDefs(defs, palette, grainStrength, handDrawnInk);
  const ctx: OutfitRenderContext = {
    rig: activeRig,
    palette,
    defs,
    ids,
    inkWidth: Math.max(0.8, Math.min(3.2, inkWeight)),
    fineWidth: Math.max(0.5, Math.min(1.6, inkWeight * 0.54)),
  };

  // 7. 渲染整套定姿服装、头饰、道具与一体化无缝底模（按视口模式/微缩槽位按需隔离图层）
  const mannequinPalette =
    viewMode === 'mannequin' || previewSlot === 'headwear' || previewSlot === 'shoes' || previewSlot === 'prop'
      ? {
          ...palette,
          ink: '#2A2825',
          skin: '#F5F1E8',
          shoe: palette.shoe,
          accent: '#9C968B',
        }
      : palette;

  const showOutfitLayer =
    viewMode !== 'mannequin' &&
    previewSlot !== 'headwear' &&
    previewSlot !== 'shoes' &&
    previewSlot !== 'prop';
  const showHeadwearLayer =
    viewMode !== 'mannequin' &&
    previewSlot !== 'shoes' &&
    previewSlot !== 'prop';
  const showShoesLayer =
    viewMode !== 'mannequin' &&
    previewSlot !== 'headwear' &&
    previewSlot !== 'prop';
  const showPropLayer = viewMode === 'full' && (!previewSlot || previewSlot === 'prop');

  const outfitLayers = showOutfitLayer
    ? POSED_OUTFIT_REGISTRY[outfitEntry.id](ctx)
    : { back: '', front: '' };
  const headwearLayers = showHeadwearLayer
    ? renderHeadwearTemplate(headwearId, ctx)
    : { back: '', front: '' };
  const shoesSvg = showShoesLayer ? renderShoeTemplate(shoeId, ctx) : '';
  const propRendered = showPropLayer
    ? renderPropTemplate(activePropId, ctx)
    : { markup: '', isBackLayer: false };
  const occludedZones =
    viewMode === 'mannequin' || !showOutfitLayer ? [] : (outfitEntry.occludesBody ?? []);
  const mannequinOcclusion =
    previewSlot === 'shoes'
      ? { shoulders: true, upperArms: true, upperThighs: true }
      : {
          shoulders: occludedZones.includes('shoulders'),
          upperArms: occludedZones.includes('upperArms'),
          upperThighs: occludedZones.includes('upperThighs'),
        };
  const mannequinSvg =
    viewMode === 'outfit'
      ? ''
      : renderUnifiedMannequin(activeRig, mannequinPalette, ctx.inkWidth, mannequinOcclusion);
  const headSvg =
    viewMode === 'outfit' || previewSlot === 'shoes'
      ? ''
      : renderCroquisHead(activeRig, mannequinPalette, ctx.inkWidth);
  const guidesSvg = showGuides ? renderDraftGuides(activeRig, mannequinPalette) : '';
  const rigOverlaySvg = showRigJoints
    ? renderRigJointOverlay(activeRig, {
        rightHandVisible: outfitEntry.rightHandVisible,
        leftHandVisible: outfitEntry.leftHandVisible,
        hasBackHalo: (outfitEntry.occupiedZones ?? []).includes('backUpperHalo'),
      })
    : '';

  const inkFilterAttr = ids.inkSoftFilter
    ? ` filter="url(#${escapeXml(ids.inkSoftFilter)})"`
    : '';

  const backPropSvg = propRendered.isBackLayer ? propRendered.markup : '';
  const frontPropSvg = propRendered.isBackLayer ? '' : propRendered.markup;

  const nodes: SceneNode[] = [
    {
      id: 'couture-paper-bg',
      kind: 'fragment',
      markup: `<rect x="0" y="0" width="${width}" height="${height}" fill="${
        viewMode === 'full' ? `url(#${escapeXml(ids.paperGrad)})` : '#F7F5F0'
      }"/>`,
    },
    ...(showWash && viewMode === 'full'
      ? [
          {
            id: 'couture-wash-layer',
            kind: 'fragment' as const,
            markup: `
              <g id="couture-watercolor-wash">
                <ellipse cx="212" cy="296" rx="146" ry="214" fill="url(#${escapeXml(ids.washGrad)})"/>
                <ellipse cx="196" cy="526" rx="76" ry="11" fill="${escapeXml(palette.ink)}" fill-opacity="0.06"/>
              </g>
            `,
          },
        ]
      : []),
    ...(guidesSvg
      ? [
          {
            id: 'couture-guides-layer',
            kind: 'fragment' as const,
            markup: guidesSvg,
          },
        ]
      : []),
    {
      id: 'couture-figure-layer',
      kind: 'fragment',
      markup: `
        <g id="couture-character"${inkFilterAttr}>
          ${backPropSvg}
          ${outfitLayers.back}
          ${headwearLayers.back}
          ${mannequinSvg}
          ${headSvg}
          ${shoesSvg}
          ${outfitLayers.front}
          ${headwearLayers.front}
          ${frontPropSvg}
        </g>
      `,
    },
    ...(viewMode === 'full'
      ? [
          {
            id: 'couture-paper-grain',
            kind: 'fragment' as const,
            markup: `<rect x="0" y="0" width="${width}" height="${height}" fill="${escapeXml(palette.paperStops[0])}" opacity="0.72" filter="url(#${escapeXml(ids.paperGrain)})" style="mix-blend-mode:multiply;pointer-events:none;"/>`,
          },
        ]
      : []),
    ...(rigOverlaySvg
      ? [
          {
            id: 'couture-rig-overlay-layer',
            kind: 'fragment' as const,
            markup: rigOverlaySvg,
          },
        ]
      : []),
  ];

  const body = renderSceneGraph(nodes);

  return {
    attributes: {
      viewBox: `0 0 ${width} ${height}`,
      fill: 'none',
    },
    body,
    defs: externalDefs ? undefined : defs.toMarkup(),
    extra: () => {
      const optionConstraints = buildOptionConstraints(outfitEntry, poseId, poseLocked);
      const headwearMeta = MANIFEST.headwear.find((h) => h.id === headwearId);
      const shoeMeta = MANIFEST.shoes.find((s) => s.id === shoeId);
      const propMeta = MANIFEST.props.find((p) => p.id === propId);
      const colorwaySwatches: Record<string, string[]> = {};
      for (const cwId of ALL_COUTURE_COLORWAYS) {
        const cw = COUTURE_COLORWAYS[cwId];
        colorwaySwatches[cwId] = [
          cw.paperStops[0],
          cw.primaryStops[1],
          cw.secondaryStops[1],
          cw.gold,
        ];
      }
      return {
        outfitSet: outfitEntry.id,
        pose: poseId,
        colorway: colorwayId,
        headwear: headwearId,
        shoes: shoeId,
        prop: propId,
        viewMode,
        rigId: RIG_SPEC.id,
        rigBinding: {
          rigId: RIG_SPEC.id,
          poseId,
          poseLabel: rig.label,
          bodySpec: '十头身 S 曲线黄金素体',
          sockets: [
            {
              id: 'head',
              label: '头部与帽饰锚点',
              visible: true,
              boundAsset: headwearMeta?.name ?? headwearId,
            },
            {
              id: 'wristR',
              label: '右腕握持挂点',
              visible: outfitEntry.rightHandVisible,
              boundAsset:
                propMeta && propMeta.anchor === 'wristR' ? propMeta.name : undefined,
            },
            {
              id: 'wristL',
              label: '左腕握持挂点',
              visible: outfitEntry.leftHandVisible,
              boundAsset:
                propMeta && propMeta.anchor === 'wristL' ? propMeta.name : undefined,
            },
            {
              id: 'ankleLR',
              label: '双足与鞋履挂点',
              visible: true,
              boundAsset: shoeMeta?.name ?? shoeId,
            },
          ],
          occupiedZones: outfitEntry.occupiedZones ?? [],
          occludedBodyZones: outfitEntry.occludesBody ?? [],
        },
        optionPreviewConfig: {
          outfitSet: {
            kind: 'render',
            previewSlot: 'outfitSet',
            viewBox: '84 114 252 406',
          },
          pose: {
            kind: 'render',
            previewSlot: 'pose',
            viewBox: '108 58 204 476',
          },
          colorway: {
            kind: 'swatch',
            swatches: colorwaySwatches,
          },
          headwear: {
            kind: 'render',
            previewSlot: 'headwear',
            viewBox: '132 16 156 144',
            baseTraits: { pose: ['serenePoise'] },
          },
          shoes: {
            kind: 'render',
            previewSlot: 'shoes',
            viewBox: '176 472 68 58',
            baseTraits: { pose: ['serenePoise'] },
          },
          prop: {
            kind: 'render',
            previewSlot: 'prop',
            viewBox: '112 110 245 205',
            viewBoxOverrides: {
              none: '126 175 168 128',
              silkClutch: '110 212 110 112',
              foldingFan: '234 118 118 118',
              inkParasol: '202 62 182 182',
            },
          },
        },
        optionConstraints,
        hiddenTraits: buildHiddenTraits(optionConstraints),
      };
    },
  };
}

export const COUTURE_RIG_SPEC = RIG_SPEC;
export const COUTURE_MANIFEST = MANIFEST;
export type { CoutureOutfitSetId };

export interface CoutureLayerMask {
  paper: boolean;
  wash: boolean;
  outfitBack: boolean;
  headwearBack: boolean;
  mannequin: boolean;
  head: boolean;
  shoes: boolean;
  outfitFront: boolean;
  headwearFront: boolean;
  prop: boolean;
  grain: boolean;
  joints: boolean;
}

export const DEFAULT_COUTURE_LAYER_MASK: CoutureLayerMask = {
  paper: true,
  wash: true,
  outfitBack: true,
  headwearBack: true,
  mannequin: true,
  head: true,
  shoes: true,
  outfitFront: true,
  headwearFront: true,
  prop: true,
  grain: true,
  joints: false,
};

/** 供架构透视页直接调用真实生产图层渲染器，支持逐层开关与 JSON 骨骼叠加 */
export function renderCoutureLayerPreview(params: {
  outfitId: CoutureOutfitSetId;
  poseId: CouturePoseId;
  shoeId?: CoutureShoeId;
  propId?: CouturePropId;
  layers: CoutureLayerMask;
}): string {
  const { outfitId, poseId, shoeId, propId = 'none', layers } = params;
  const defs = new SvgDefsRegistry('xray');
  const { width, height } = RIG_SPEC.viewBox;
  const outfitEntry =
    MANIFEST.outfitSets.find((o) => o.id === outfitId) ?? MANIFEST.outfitSets[0];
  const safePoseId = outfitEntry.allowedPoses.includes(poseId)
    ? poseId
    : outfitEntry.allowedPoses[0];
  const rig = RIG_SPEC.poses[safePoseId] ?? RIG_SPEC.poses.contrapposto;
  const palette = COUTURE_COLORWAYS[outfitEntry.defaultColorway];
  const ids = registerCoutureDefs(defs, palette, 9, true);
  const ctx: OutfitRenderContext = {
    rig,
    palette,
    defs,
    ids,
    inkWidth: 1.7,
    fineWidth: 0.92,
  };

  const outfitRenderer = POSED_OUTFIT_REGISTRY[outfitEntry.id];
  const outfitLayers = outfitRenderer(ctx);
  const headwearLayers = renderHeadwearTemplate(outfitEntry.defaultHeadwear, ctx);
  const safeShoe: CoutureShoeId =
    shoeId && outfitEntry.compatibleShoes.includes(shoeId) ? shoeId : outfitEntry.defaultShoe;
  const shoesSvg = layers.shoes ? renderShoeTemplate(safeShoe, ctx) : '';
  const safeProp =
    propId !== 'none' && isPropCompatibleWithPose(outfitEntry, safePoseId, propId)
      ? propId
      : 'none';
  const propRendered = renderPropTemplate(safeProp, ctx);
  const anyOutfitVisible = layers.outfitFront || layers.outfitBack;
  const previewOcclusion = anyOutfitVisible
    ? {
        shoulders: outfitEntry.occludesBody?.includes('shoulders'),
        upperArms: outfitEntry.occludesBody?.includes('upperArms'),
        upperThighs: outfitEntry.occludesBody?.includes('upperThighs'),
      }
    : undefined;
  const mannequinSvg = layers.mannequin
    ? renderUnifiedMannequin(rig, palette, ctx.inkWidth, previewOcclusion)
    : '';
  const headSvg = layers.head ? renderCroquisHead(rig, palette, ctx.inkWidth) : '';
  const jointsSvg = layers.joints
    ? renderRigJointOverlay(rig, {
        rightHandVisible: outfitEntry.rightHandVisible,
        leftHandVisible: outfitEntry.leftHandVisible,
        hasBackHalo: (outfitEntry.occupiedZones ?? []).includes('backUpperHalo'),
      })
    : '';
  const inkFilterAttr = ids.inkSoftFilter ? ` filter="url(#${escapeXml(ids.inkSoftFilter)})"` : '';

  const body = [
    layers.paper
      ? `<rect x="0" y="0" width="${width}" height="${height}" fill="url(#${escapeXml(ids.paperGrad)})"/>`
      : `<rect x="0" y="0" width="${width}" height="${height}" fill="#FAF9F6"/>`,
    layers.wash
      ? `<g id="xray-wash"><ellipse cx="212" cy="296" rx="146" ry="214" fill="url(#${escapeXml(ids.washGrad)})"/><ellipse cx="196" cy="526" rx="76" ry="11" fill="${escapeXml(palette.ink)}" fill-opacity="0.06"/></g>`
      : '',
    `<g id="xray-figure"${inkFilterAttr}>`,
    layers.prop && propRendered.isBackLayer ? propRendered.markup : '',
    layers.outfitBack ? outfitLayers.back : '',
    layers.headwearBack ? headwearLayers.back : '',
    mannequinSvg,
    headSvg,
    shoesSvg,
    layers.outfitFront ? outfitLayers.front : '',
    layers.headwearFront ? headwearLayers.front : '',
    layers.prop && !propRendered.isBackLayer ? propRendered.markup : '',
    `</g>`,
    layers.grain
      ? `<rect x="0" y="0" width="${width}" height="${height}" fill="${escapeXml(palette.paperStops[0])}" opacity="0.65" filter="url(#${escapeXml(ids.paperGrain)})" style="mix-blend-mode:multiply;pointer-events:none;"/>`
      : '',
    jointsSvg,
  ].join('');

  const svg = assembleSvgDocument({
    attributes: { viewBox: `0 0 ${width} ${height}`, fill: 'none' },
    defsMarkup: defs.toMarkup(),
    body,
  });
  return toSvgDataUri(svg);
}
