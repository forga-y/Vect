import type { VectorGenerator } from '@vectorkit/vector-core';
import {
  COUTURE_MANIFEST,
  COUTURE_RIG_SPEC,
  createCoutureCroquis,
} from './coutureCroquis/engine';
import { ALL_COUTURE_COLORWAYS } from './coutureCroquis/palettes';
import type { CoutureCroquisOptions, CouturePoseId } from './coutureCroquis/types';

/**
 * 新中式高定水墨时装效果图（Couture Croquis）
 * 严格遵循 docs/svg-asset-binding-and-rig-architecture.md 的数据驱动架构：
 * 素体骨骼定义在 rigs/croquis-10h.json，整套服装绑定与约束声明在 manifests/assets.json，
 * 本文件仅作为 @vectorkit/vector-core 的薄插件包装层暴露参数 Schema。
 */
const OUTFIT_SET_IDS = COUTURE_MANIFEST.outfitSets.map((o) => o.id);
const POSE_IDS = Object.keys(COUTURE_RIG_SPEC.poses) as CouturePoseId[];
const HEADWEAR_IDS = COUTURE_MANIFEST.headwear.map((h) => h.id);
const SHOE_IDS = COUTURE_MANIFEST.shoes.map((s) => s.id);
const PROP_IDS = COUTURE_MANIFEST.props.map((p) => p.id);

export const coutureCroquisStyle: VectorGenerator<CoutureCroquisOptions> = {
  meta: {
    title: 'Couture Croquis — 高定水墨时装效果图',
    creator: 'VectorKit Atelier',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  schema: {
    $schema: 'http://json-schema.org/draft-07/schema#',
    properties: {
      outfitSet: {
        type: 'array',
        items: { type: 'string', enum: OUTFIT_SET_IDS },
        default: OUTFIT_SET_IDS,
        description: '高定整套造型（每套独立精裁 posed-svg 蓝图）',
      },
      pose: {
        type: 'array',
        items: { type: 'string', enum: POSE_IDS },
        default: POSE_IDS,
        description: '十头身反姿势骨骼体态',
      },
      colorway: {
        type: 'array',
        items: { type: 'string', enum: ALL_COUTURE_COLORWAYS },
        description: '水墨高定色盘（未指定时采用造型策展默认色盘）',
      },
      headwear: {
        type: 'array',
        items: { type: 'string', enum: HEADWEAR_IDS },
        description: '头饰与复古发型（自动遵循造型兼容清单）',
      },
      shoes: {
        type: 'array',
        items: { type: 'string', enum: SHOE_IDS },
        description: '高定鞋履搭配（按造型轮廓自动适配鞋型）',
      },
      prop: {
        type: 'array',
        items: { type: 'string', enum: PROP_IDS },
        description: '手持配饰道具（仅在对应手部可见时挂载）',
      },
      viewMode: {
        type: 'array',
        items: { type: 'string', enum: ['full', 'mannequin', 'outfit'] },
        default: ['full'],
        description: '画布视口模式（精绘成稿 / 素白底模 / 服装蓝图）',
      },
      showRigJoints: {
        type: 'boolean',
        default: false,
        description: '显示十头身骨骼关节点与挂点边界',
      },
      inkWeight: {
        type: 'number',
        minimum: 0.8,
        maximum: 3.0,
        default: 1.7,
        description: '水墨轮廓粗细',
      },
      grainOpacity: {
        type: 'number',
        minimum: 0,
        maximum: 22,
        default: 9,
        description: '宣纸纤维颗粒质感',
      },
      handDrawnInk: {
        type: 'boolean',
        default: true,
        description: '手绘墨线微扰',
      },
      showWatercolorWash: {
        type: 'boolean',
        default: true,
        description: '水彩晕染底斑',
      },
      showCroquisLines: {
        type: 'boolean',
        default: false,
        description: '十头身草稿比例线',
      },
    },
  },
  create: createCoutureCroquis,
};
