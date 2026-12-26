import { DismissibleTip } from '../components/DismissibleTip';
import { ModuleTaxonomyView } from '../features/architecture/ModuleTaxonomyView';

export function ArchitecturePage() {
  return (
    <div>
      <DismissibleTip
        tipId="architecture_tip"
        label="三层解耦说明"
        content="项目已将核心引擎、JSON 配置与素材库彻底分离：@character-engine 负责参数化角色渲染，@character-data 管理拆分 JSON 与 SVG 素材，src/lib/styleEngine 作为插件总线统一接入多源矢量库（DiceBear 仅是其中一个可替换适配器）。"
      />

      <div className="max-w-[1280px] mx-auto px-6 pt-12 space-y-12">
        <header className="space-y-4 max-w-3xl pb-8 border-b border-[#E4E2DC]">
          <p className="text-xs tracking-wider text-[#57544F]">
            引擎 · 配置 · 素材 三层独立架构
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#121210] tracking-tight">
            系统架构与矢量引擎
          </h1>
          <p className="text-base text-[#57544F] leading-relaxed">
            站点内部拥有独立的角色渲染引擎（<code className="font-mono text-sm text-[#121210]">packages/character-engine</code>）与拆分式数据素材包（<code className="font-mono text-sm text-[#121210]">packages/character-data</code>），并通过统一插件总线（<code className="font-mono text-sm text-[#121210]">src/lib/styleEngine</code>）把自研风格、DiceBear 等第三方矢量适配器并列调度。
          </p>
        </header>

        <ModuleTaxonomyView />
      </div>
    </div>
  );
}
