import type { VectorGenerator, VectorMeta } from '@vectorkit/vector-core';
import type { CharacterEngineRegistry } from '../registry/assetRegistry';
import type {
  AccessoryStyleId,
  BodyBuildId,
  CharacterAvatarOptions,
  CharacterFramingId,
  EarStyleId,
  HandGestureId,
  PoseId,
  RenderMode,
  SubStyleConfig,
} from '../types';
import { checkPairCompatibility } from '../compatibility/rules';
import { composeCharacterSvg } from './composer';
import { buildCharacterVectorSchema } from './styleSchema';

function isHiddenInFraming(
  registry: CharacterEngineRegistry,
  slot: 'accessories' | 'shoes',
  id: string,
  framing: CharacterFramingId
): boolean {
  if (framing !== 'portrait') return false;
  const entry = registry.getManifestEntry(slot, id);
  return Boolean(entry?.hideInPortrait || entry?.behavior?.hideInPortrait);
}

/**
 * 基于二级风格配置与素材注册表生成标准 @vectorkit/vector-core VectorGenerator 实例
 * 彻底摆脱 @dicebear/core 类型与运行壳绑定；所有角色风格均直接实现通用矢量契约。
 */
export function createCharacterStyleFromSubStyle(params: {
  subStyle: SubStyleConfig;
  registry: CharacterEngineRegistry;
  titleOverride?: string;
  defaultFramingOverride?: CharacterFramingId;
  defaultRenderModesOverride?: RenderMode[];
  defaultShowGuidesOverride?: boolean;
}): VectorGenerator<CharacterAvatarOptions> {
  const { subStyle, registry } = params;
  const rules = subStyle.visualRules;
  const compat = subStyle.compatibility;
  const pal = subStyle.palette;

  const defaultFraming = params.defaultFramingOverride ?? rules.defaultFraming;
  const defaultRenderModes =
    params.defaultRenderModesOverride ?? rules.defaultRenderModes;
  const defaultShowGuides =
    params.defaultShowGuidesOverride ?? rules.defaultShowGuides;

  const meta: VectorMeta = {
    title: params.titleOverride ?? subStyle.englishName,
    creator: 'VectorKit',
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  };

  const schema = buildCharacterVectorSchema({
    subStyle,
    defaultFraming,
    defaultRenderModes,
    defaultShowGuides,
  });

  return {
    meta,
    schema,
    create: ({ prng, options, defs }) => {
      const framing: CharacterFramingId =
        Array.isArray(options.framing) && options.framing[0]
          ? options.framing[0]
          : defaultFraming;
      const renderMode = prng.pick(
        options.renderMode ?? defaultRenderModes,
        defaultRenderModes[0]
      );
      const bodyType = prng.pick<BodyBuildId>(
        options.bodyType ?? rules.bodyTypes,
        rules.bodyTypes[0]
      );
      const bodyScale =
        typeof options.bodyScale === 'number' ? options.bodyScale : 0;
      const pose: PoseId = prng.pick(options.pose ?? rules.poses, rules.poses[0]);
      const handGesture: HandGestureId = prng.pick<HandGestureId>(
        options.handGesture ?? ['auto'],
        'auto'
      );

      const face = prng.pick(options.face ?? compat.faces, compat.faces[0]);
      const hair = prng.pick(options.hair ?? compat.hairs, compat.hairs[0]);
      const eyes = prng.pick(options.eyes ?? compat.eyes, compat.eyes[0]);
      const brows = prng.pick(options.brows ?? compat.brows, compat.brows[0]);
      const nose = prng.pick(options.nose ?? compat.noses, compat.noses[0]);
      const mouth = prng.pick(options.mouth ?? compat.mouths, compat.mouths[0]);
      const cheek = prng.pick(options.cheek ?? compat.cheeks, compat.cheeks[0]);
      const clothing = prng.pick(
        options.clothing ?? compat.clothings,
        compat.clothings[0]
      );
      const shoes = prng.pick(options.shoes ?? compat.shoes, compat.shoes[0]);

      const isAccAllowed = (accId: string): { allowed: boolean; reason?: string } => {
        if (accId === 'none') return { allowed: true };
        if (isHiddenInFraming(registry, 'accessories', accId, framing)) {
          return { allowed: false, reason: '半身特写画幅下不展示手持或下半身配饰' };
        }
        const pairCheck = checkPairCompatibility(
          { hair, clothing, accessories: accId },
          subStyle
        );
        if (!pairCheck.compatible) {
          return {
            allowed: false,
            reason: pairCheck.conflicts[0]?.reason ?? '与当前发型或服饰互斥',
          };
        }
        return { allowed: true };
      };

      const explicitAccPool = (options.accessories ?? []).filter(
        (id) => isAccAllowed(id).allowed
      );
      const autoAccPool = compat.accessories.filter((id) => isAccAllowed(id).allowed);
      const showAcc =
        explicitAccPool.length > 0
          ? explicitAccPool[0] !== 'none'
          : prng.bool(options.accessoriesProbability ?? 65);
      const accessory: AccessoryStyleId =
        showAcc && (explicitAccPool.length > 0 || autoAccPool.length > 0)
          ? prng.pick(
              explicitAccPool.length > 0 ? explicitAccPool : autoAccPool,
              'none'
            )
          : 'none';

      const earStyle: EarStyleId = prng.pick<EarStyleId>(
        options.earStyle ?? [rules.earStyle ?? 'human'],
        rules.earStyle ?? 'human'
      );

      const result = composeCharacterSvg(registry, {
        framing,
        renderMode,
        outlineMode: rules.outlineMode,
        strokeScale: rules.strokeScale,
        earStyle,
        bodyType,
        bodyScale,
        pose,
        handGesture,
        spineLean: typeof options.spineLean === 'number' ? options.spineLean : 0,
        armSpread: typeof options.armSpread === 'number' ? options.armSpread : 0,
        headTilt: typeof options.headTilt === 'number' ? options.headTilt : 0,
        showGuides:
          typeof options.showGuides === 'boolean'
            ? options.showGuides
            : defaultShowGuides,
        face,
        hair,
        eyes,
        brows,
        nose,
        mouth,
        cheek,
        clothing,
        shoes,
        accessory,
        skinColor: prng.pick(
          options.skinColor ?? pal.skinColors,
          pal.skinColors[0]
        ),
        hairColor: prng.pick(
          options.hairColor ?? pal.hairColors,
          pal.hairColors[0]
        ),
        clothingColor: prng.pick(
          options.clothingColor ?? pal.clothingColors,
          pal.clothingColors[0]
        ),
        shoeColor: prng.pick(
          options.shoeColor ?? pal.shoeColors,
          pal.shoeColors[0]
        ),
        glassesColor: prng.pick(
          options.glassesColor ?? pal.glassesColors,
          pal.glassesColors[0]
        ),
        accessoryColor: prng.pick(
          options.accessoryColor ?? pal.accessoryColors,
          pal.accessoryColors[0]
        ),
        inkColor: prng.pick(options.inkColor ?? pal.inkColors, pal.inkColors[0]),
      }, defs);

      const accessoryConstraints: Record<string, { allowed: boolean; reason?: string }> = {
        none: { allowed: true },
      };
      for (const accId of compat.accessories) {
        accessoryConstraints[accId] = isAccAllowed(accId);
      }

      const shoeConstraints: Record<string, { allowed: boolean; reason?: string }> = {};
      for (const shoeId of compat.shoes) {
        shoeConstraints[shoeId] =
          framing === 'portrait'
            ? { allowed: false, reason: '半身特写画幅下鞋履处于取景框外' }
            : { allowed: true };
      }

      const hiddenTraits: string[] = [];
      if (framing === 'portrait') {
        hiddenTraits.push('shoes', 'shoeColor');
      }

      const accEntry = registry.getManifestEntry('accessories', accessory);
      const shoeEntry = registry.getManifestEntry('shoes', shoes);
      const hairEntry = registry.getManifestEntry('hair', hair);
      const hasHandheld = Boolean(accEntry && registry.doesAssetTriggerHolding('accessories', accessory));
      const propSocketId = result.rig.propHand === 'left' ? 'wristL' : 'wristR';

      const POSE_TITLE_MAP: Record<string, string> = {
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
      };
      const BODY_TITLE_MAP: Record<string, string> = {
        petite: '娇小纤细骨架',
        slim: '修长优雅骨架',
        balanced: '标准黄金比例',
        athletic: '舒展运动骨架',
        broad: '宽厚健硕骨架',
      };

      const rigBinding = {
        rigId: 'character-rig-v2',
        poseId: pose,
        poseLabel: POSE_TITLE_MAP[pose] ?? pose,
        bodySpec: BODY_TITLE_MAP[bodyType] ?? bodyType,
        sockets: [
          {
            id: 'head',
            label: '头部与发饰锚点',
            visible: true,
            boundAsset: hairEntry?.name ?? hair,
          },
          {
            id: propSocketId,
            label: result.rig.propHand === 'left' ? '左腕握持挂点' : '右腕握持挂点',
            visible: framing !== 'portrait' || !hasHandheld,
            boundAsset: hasHandheld ? (accEntry?.name ?? accessory) : undefined,
          },
          {
            id: 'ankle',
            label: '足踝与鞋履挂点',
            visible: framing !== 'portrait',
            boundAsset: framing !== 'portrait' ? (shoeEntry?.name ?? shoes) : undefined,
          },
        ],
        occupiedZones: framing === 'portrait' ? ['belowChestClipped'] : [],
      };

      return {
        attributes: {
          viewBox: result.viewBox,
          fill: 'none',
        },
        body: result.body,
        extra: () => ({
          ...result.extra,
          rigId: 'character-rig-v2',
          rigBinding,
          hiddenTraits,
          optionPreviewConfig: {
            hair: { kind: 'render', viewBox: '24 14 152 140', baseTraits: { framing: ['portrait'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
            face: { kind: 'render', viewBox: '42 46 116 96', baseTraits: { framing: ['portrait'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
            eyes: { kind: 'render', viewBox: '54 64 92 48', baseTraits: { framing: ['portrait'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
            brows: { kind: 'render', viewBox: '54 58 92 44', baseTraits: { framing: ['portrait'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
            nose: { kind: 'render', viewBox: '66 74 68 48', baseTraits: { framing: ['portrait'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
            mouth: { kind: 'render', viewBox: '64 88 72 48', baseTraits: { framing: ['portrait'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
            cheek: { kind: 'render', viewBox: '48 68 104 64', baseTraits: { framing: ['portrait'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
            earStyle: { kind: 'render', viewBox: '28 54 144 82', baseTraits: { framing: ['portrait'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
            clothing: { kind: 'render', viewBox: '16 130 168 172', baseTraits: { framing: ['figure'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
            shoes: { kind: 'render', viewBox: '42 368 116 74', baseTraits: { framing: ['figure'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
            pose: { kind: 'render', viewBox: '-46 10 292 426', baseTraits: { framing: ['figure'], renderMode: ['clayWhite'] } },
            bodyType: { kind: 'render', viewBox: '-36 10 272 426', baseTraits: { framing: ['figure'], pose: ['standingCalm'], renderMode: ['clayWhite'] } },
            handGesture: { kind: 'render', viewBox: '-46 80 292 240', baseTraits: { framing: ['figure'], renderMode: ['clayWhite'] } },
            accessories: { kind: 'render', viewBox: '-12 18 224 270', baseTraits: { framing: ['figure'], pose: ['standingCalm'], renderMode: ['characterColor'] } },
          },
          optionConstraints: {
            accessories: accessoryConstraints,
            shoes: shoeConstraints,
          },
        }),
      };
    },
  };
}
