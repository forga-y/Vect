import { Eye, EyeOff } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  COUTURE_MANIFEST,
  COUTURE_RIG_SPEC,
  DEFAULT_COUTURE_LAYER_MASK,
  renderCoutureLayerPreview,
  type CoutureLayerMask,
  type CoutureOutfitSetId,
  type CouturePoseId,
  type CouturePropId,
  type CoutureShoeId,
} from '@vectorkit/style-illustrations';
import { XRAY_LAYERS, type XrayLayerKey } from './architectureData';

interface LayerXrayViewProps {
  initialFocusLayer: XrayLayerKey;
  initialPreset: 'full' | 'bare' | 'outfit' | 'joints';
}

function buildMaskForPreset(preset: 'full' | 'bare' | 'outfit' | 'joints'): CoutureLayerMask {
  if (preset === 'bare') {
    return {
      paper: true,
      wash: false,
      outfitBack: false,
      headwearBack: false,
      mannequin: true,
      head: true,
      shoes: false,
      outfitFront: false,
      headwearFront: false,
      prop: false,
      grain: false,
      joints: true,
    };
  }
  if (preset === 'outfit') {
    return {
      paper: true,
      wash: false,
      outfitBack: true,
      headwearBack: false,
      mannequin: false,
      head: false,
      shoes: true,
      outfitFront: true,
      headwearFront: false,
      prop: false,
      grain: false,
      joints: false,
    };
  }
  if (preset === 'joints') {
    return { ...DEFAULT_COUTURE_LAYER_MASK, joints: true };
  }
  return { ...DEFAULT_COUTURE_LAYER_MASK };
}

export function LayerXrayView({ initialFocusLayer, initialPreset }: LayerXrayViewProps) {
  const [outfitId, setOutfitId] = useState<CoutureOutfitSetId>('scallopMermaid');
  const [poseId, setPoseId] = useState<CouturePoseId>('gracefulHold');
  const [shoeId, setShoeId] = useState<CoutureShoeId>('stilettoPump');
  const [propId, setPropId] = useState<CouturePropId>('foldingFan');
  const [layers, setLayers] = useState<CoutureLayerMask>(() => buildMaskForPreset(initialPreset));
  const [selectedLayerKey, setSelectedLayerKey] = useState<XrayLayerKey>(initialFocusLayer);

  const selectedSpec =
    XRAY_LAYERS.find((l) => l.key === selectedLayerKey) ?? XRAY_LAYERS[0];

  const activeOutfit =
    COUTURE_MANIFEST.outfitSets.find((o) => o.id === outfitId) ?? COUTURE_MANIFEST.outfitSets[0];

  const safeShoeId = activeOutfit.compatibleShoes.includes(shoeId)
    ? shoeId
    : activeOutfit.defaultShoe;

  const compatiblePropsForPose = useMemo(
    () =>
      activeOutfit.allowProps.filter((pid) => {
        const pMeta = COUTURE_MANIFEST.props.find((p) => p.id === pid);
        return Boolean(pMeta && pMeta.allowedPoses.includes(poseId));
      }),
    [activeOutfit, poseId]
  );

  const safePropId = compatiblePropsForPose.includes(propId) ? propId : 'none';

  const previewUri = useMemo(
    () => renderCoutureLayerPreview({ outfitId, poseId, shoeId: safeShoeId, propId: safePropId, layers }),
    [outfitId, poseId, safeShoeId, safePropId, layers]
  );

  const toggleLayer = (key: XrayLayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyPreset = (preset: 'full' | 'bare' | 'outfit' | 'joints') => {
    setLayers(buildMaskForPreset(preset));
    if (preset === 'bare') setSelectedLayerKey('mannequin');
    if (preset === 'outfit') setSelectedLayerKey('outfitFront');
    if (preset === 'joints') setSelectedLayerKey('joints');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* 左侧实时透视画布 */}
      <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[#57544F] truncate">
              实时透视 · {activeOutfit.name}
            </p>
          </div>
          <select
            aria-label="切换姿态"
            value={poseId}
            onChange={(e) => {
              const nextPose = e.target.value as CouturePoseId;
              setPoseId(nextPose);
              const nextPropMeta = COUTURE_MANIFEST.props.find((p) => p.id === propId);
              if (nextPropMeta && !nextPropMeta.allowedPoses.includes(nextPose)) {
                setPropId('none');
              }
            }}
            className="px-2.5 py-1.5 text-xs bg-[#F8F7F4] text-[#121210] border border-[#E4E2DC] rounded-lg cursor-pointer"
          >
            {activeOutfit.allowedPoses.map((pid) => (
              <option key={pid} value={pid}>
                {COUTURE_RIG_SPEC.poses[pid]?.label ?? pid}
              </option>
            ))}
          </select>
        </div>

        {/* 快速视图隔离按钮 */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1EFE9] rounded-lg">
          {(
            [
              { id: 'full', label: '完整成稿' },
              { id: 'bare', label: '仅白模骨架' },
              { id: 'outfit', label: '仅服装蓝图' },
              { id: 'joints', label: '叠加骨骼点' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => applyPreset(btn.id)}
              className="flex-1 px-2 py-1.5 text-xs font-medium rounded-md text-[#121210] hover:bg-[#FFFFFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="mx-auto aspect-[420/580] max-w-[330px] rounded-xl overflow-hidden border border-[#E4E2DC] bg-[#F8F7F4]">
          <img
            src={previewUri}
            alt={`${activeOutfit.name} 图层透视`}
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full object-contain block"
          />
        </div>

        {/* 切换造型、鞋履与测试道具 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <label className="space-y-1 text-xs text-[#57544F]">
            <span>切换造型</span>
            <select
              value={outfitId}
              onChange={(e) => {
                const nextId = e.target.value as CoutureOutfitSetId;
                setOutfitId(nextId);
                const nextMeta = COUTURE_MANIFEST.outfitSets.find((o) => o.id === nextId);
                const nextPose =
                  nextMeta && nextMeta.allowedPoses.includes(poseId)
                    ? poseId
                    : nextMeta?.allowedPoses[0] ?? 'contrapposto';
                if (nextPose !== poseId) setPoseId(nextPose);
                if (nextMeta && !nextMeta.compatibleShoes.includes(shoeId)) {
                  setShoeId(nextMeta.defaultShoe);
                }
                const propMeta = COUTURE_MANIFEST.props.find((p) => p.id === propId);
                if (
                  nextMeta &&
                  (!nextMeta.allowProps.includes(propId) ||
                    (propMeta && !propMeta.allowedPoses.includes(nextPose)))
                ) {
                  setPropId('none');
                }
              }}
              className="w-full px-2.5 py-2 text-xs bg-[#F8F7F4] text-[#121210] border border-[#E4E2DC] rounded-lg cursor-pointer"
            >
              {COUTURE_MANIFEST.outfitSets.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-[#57544F]">
            <span>鞋履款式</span>
            <select
              value={safeShoeId}
              onChange={(e) => setShoeId(e.target.value as CoutureShoeId)}
              className="w-full px-2.5 py-2 text-xs bg-[#F8F7F4] text-[#121210] border border-[#E4E2DC] rounded-lg cursor-pointer"
            >
              {activeOutfit.compatibleShoes.map((sid) => {
                const sMeta = COUTURE_MANIFEST.shoes.find((s) => s.id === sid);
                return (
                  <option key={sid} value={sid}>
                    {sMeta?.name ?? sid}
                  </option>
                );
              })}
            </select>
          </label>
          <label className="space-y-1 text-xs text-[#57544F]">
            <span>挂载道具</span>
            <select
              value={safePropId}
              onChange={(e) => setPropId(e.target.value as CouturePropId)}
              className="w-full px-2.5 py-2 text-xs bg-[#F8F7F4] text-[#121210] border border-[#E4E2DC] rounded-lg cursor-pointer"
            >
              {compatiblePropsForPose.map((pid) => {
                const pMeta = COUTURE_MANIFEST.props.find((p) => p.id === pid);
                return (
                  <option key={pid} value={pid}>
                    {pMeta?.name ?? pid}
                  </option>
                );
              })}
            </select>
          </label>
        </div>
      </div>

      {/* 右侧 Z 轴图层堆栈 + 当前层归因诊断 */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl p-6 space-y-4">
          <div className="pb-4 border-b border-[#E4E2DC] flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-[#57544F]">
                {selectedSpec.order} · {selectedSpec.mechanism} · 负责角色：{selectedSpec.editorRole}
              </p>
              <h3 className="font-editorial text-2xl font-medium text-[#121210]">
                {selectedSpec.label}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => toggleLayer(selectedSpec.key)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#121210] bg-[#F8F7F4] border border-[#E4E2DC] hover:border-[#121210] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {layers[selectedSpec.key] ? (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>隐藏此层</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>显示此层</span>
                </>
              )}
            </button>
          </div>

          <p className="text-sm text-[#121210] leading-relaxed">{selectedSpec.explanation}</p>
          <p className="text-sm text-[#57544F] leading-relaxed py-3 px-4 rounded-xl bg-[#F8F7F4]">
            排查指引：{selectedSpec.rootCauseTip}
          </p>
          <p className="font-mono text-xs text-[#1D4ED8]">{selectedSpec.ownerFile}</p>
        </div>

        {/* 有序图层开关列表 */}
        <div className="bg-[#FFFFFF] border border-[#E4E2DC] rounded-2xl overflow-hidden divide-y divide-[#E4E2DC]">
          {XRAY_LAYERS.map((layer) => {
            const isSelected = layer.key === selectedLayerKey;
            const visible = layers[layer.key];
            return (
              <div
                key={layer.key}
                className={`flex items-center justify-between gap-4 px-5 py-3 transition-colors ${
                  isSelected ? 'bg-[#EFF4FF]' : 'hover:bg-[#F8F7F4]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedLayerKey(layer.key)}
                  className="flex-1 flex items-center gap-4 text-left min-w-0 cursor-pointer"
                >
                  <span className="text-xs font-mono text-[#8A867E] w-12 shrink-0 tabular-nums">
                    {layer.order}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        isSelected ? 'text-[#1D4ED8]' : 'text-[#121210]'
                      }`}
                    >
                      {layer.label}
                    </p>
                    <p className="text-xs text-[#57544F] truncate">
                      {layer.mechanism} · {layer.ownerFile}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  aria-label={visible ? `隐藏${layer.label}` : `显示${layer.label}`}
                  onClick={() => toggleLayer(layer.key)}
                  className={`p-2 rounded-lg transition-colors shrink-0 cursor-pointer ${
                    visible
                      ? 'text-[#121210] hover:bg-[#E4E2DC]/60'
                      : 'text-[#8A867E] hover:bg-[#E4E2DC]/60'
                  }`}
                >
                  {visible ? (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
