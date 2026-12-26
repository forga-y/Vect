import { useAppRouter } from '../app/RouterProvider';

export function Footer() {
  const { navigate } = useAppRouter();

  return (
    <footer className="mt-24 border-t border-[#E4E2DC] bg-[#F8F7F4]">
      <div className="max-w-[1280px] mx-auto px-6 py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="font-editorial text-base font-medium text-[#121210]">
            VectorKit
          </p>
          <p className="text-xs text-[#57544F] max-w-md leading-relaxed">
            模块化矢量角色与图形库：核心角色引擎、分层 JSON 配置与 SVG 素材独立维护，外部开源库（如 DiceBear）仅作为可替换适配器接入；各开源风格版权归属原设计师（MIT / CC0 / CC BY 4.0）。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#57544F]">
          <button
            type="button"
            onClick={() => navigate({ page: 'character' })}
            className="hover:text-[#121210] transition-colors cursor-pointer whitespace-nowrap"
          >
            角色
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'studio' })}
            className="hover:text-[#121210] transition-colors cursor-pointer whitespace-nowrap"
          >
            图形库
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'architecture' })}
            className="hover:text-[#121210] transition-colors cursor-pointer whitespace-nowrap"
          >
            架构
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'archive' })}
            className="hover:text-[#121210] transition-colors cursor-pointer whitespace-nowrap"
          >
            已保存
          </button>
        </div>
      </div>
    </footer>
  );
}
