import type { RigBindingSnapshot } from '../../utils/inspectorConfig';

interface RigBindingCardProps {
  rigBinding: RigBindingSnapshot;
  onOpenArchitecture?: () => void;
  embedded?: boolean;
}

const ZONE_LABELS: Record<string, string> = {
  backUpperHalo: '背部大立领占区（已自动拦截冲突帽饰与长伞）',
  belowChestClipped: '半身取景裁切（已隐去鞋履与持物挂点）',
};

const BODY_MASK_LABELS: Record<string, string> = {
  shoulders: '双肩',
  upperArms: '大臂',
  upperThighs: '大腿上段',
};

/**
 * 骨骼与挂点绑定摘要卡片（零胶囊、零装饰状态点、严格纯文字+表格线排版）
 * 仅在具有 `rig` 能力的风格返回 `extra.rigBinding` 时渲染。
 */
export function RigBindingCard({
  rigBinding,
  onOpenArchitecture,
  embedded = false,
}: RigBindingCardProps) {
  return (
    <section
      aria-label="骨骼与挂点绑定状态"
      className={embedded ? 'space-y-3' : 'pt-4 border-t border-[#E4E2DC] space-y-3'}
    >
      <div className="flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          {!embedded && <h4 className="text-sm font-medium text-[#121210]">骨骼与挂点绑定</h4>}
          <p className="text-xs text-[#57544F] truncate">
            {rigBinding.poseLabel} · {rigBinding.bodySpec}
          </p>
        </div>
        {onOpenArchitecture && (
          <button
            type="button"
            onClick={onOpenArchitecture}
            className="text-xs text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            图层透视
          </button>
        )}
      </div>

      <div className="rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] divide-y divide-[#E4E2DC]">
        {rigBinding.sockets.map((socket) => {
          const statusText = !socket.visible
            ? '衣袖遮蔽 · 已锁定'
            : socket.boundAsset
              ? socket.boundAsset
              : '未挂载 · 空手暴露';

          return (
            <div
              key={socket.id}
              className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 flex items-baseline gap-1.5">
                <span className="font-medium text-[#121210] truncate">{socket.label}</span>
                <span className="font-mono text-[11px] text-[#8A867E] shrink-0">
                  {socket.id}
                </span>
              </div>
              <span
                className={`font-mono tabular-nums text-right truncate ${
                  !socket.visible
                    ? 'text-[#8A867E]'
                    : socket.boundAsset
                      ? 'text-[#1D4ED8] font-medium'
                      : 'text-[#57544F]'
                }`}
              >
                {statusText}
              </span>
            </div>
          );
        })}
      </div>

      {(rigBinding.occludedBodyZones.length > 0 || rigBinding.occupiedZones.length > 0) && (
        <div className="space-y-1 text-[11px] text-[#78746C] leading-relaxed">
          {rigBinding.occludedBodyZones.length > 0 && (
            <p>
              底层底模遮罩：已隐藏被服饰覆盖的{' '}
              {rigBinding.occludedBodyZones.map((z) => BODY_MASK_LABELS[z] ?? z).join('、')}
            </p>
          )}
          {rigBinding.occupiedZones.length > 0 && (
            <p>
              安全区规则：
              {rigBinding.occupiedZones.map((z) => ZONE_LABELS[z] ?? z).join(' / ')}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
