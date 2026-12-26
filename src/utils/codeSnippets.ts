import { getStyleCodeExportConfig, getStylePlugin } from '../lib/styleEngine';
import type { AvatarRenderState, SvgStyleId } from '../types/avatar';

/**
 * 根据插件注册中心声明的 codeExport 配置生成开发者调用示例
 * 彻底消除原先散落的 CUSTOM_STYLE_EXPORTS 硬编码映射表
 */
export function buildModularCodeSnippet(
  state: AvatarRenderState,
  mode: 'standalone' | 'collection' = 'standalone'
): string {
  const plugin = getStylePlugin(state.styleId);
  const exportConfig = getStyleCodeExportConfig(state.styleId);

  const useCollectionImport =
    mode === 'collection' && exportConfig.supportsCollectionImport && plugin?.source === 'dicebear';

  const importLine = useCollectionImport
    ? `import { ${exportConfig.varName} } from '@dicebear/collection';`
    : plugin?.source === 'dicebear' && mode === 'standalone'
    ? `import * as ${exportConfig.varName} from '${exportConfig.importPath}';`
    : `import { ${exportConfig.varName} } from '${exportConfig.importPath}';`;

  const optionsObj: Record<string, unknown> = {
    seed: state.core.seed,
  };

  if (state.core.flip) optionsObj.flip = true;
  if (state.core.rotate !== 0) optionsObj.rotate = state.core.rotate;
  if (state.core.scale !== 100) optionsObj.scale = state.core.scale;
  if (state.core.radius !== 0) optionsObj.radius = state.core.radius;
  if (state.core.translateX !== 0) optionsObj.translateX = state.core.translateX;
  if (state.core.translateY !== 0) optionsObj.translateY = state.core.translateY;
  if (state.core.backgroundColor.length > 0) {
    optionsObj.backgroundColor = state.core.backgroundColor;
  }
  if (state.core.backgroundType[0] !== 'solid') {
    optionsObj.backgroundType = state.core.backgroundType;
    optionsObj.backgroundRotation = [state.core.backgroundRotation];
  }

  for (const [k, v] of Object.entries(state.traits)) {
    if (v !== undefined && !(Array.isArray(v) && v.length === 0)) {
      optionsObj[k] = v;
    }
  }

  if (plugin?.source === 'dicebear') {
    return `import { createAvatar } from '@dicebear/core';
${importLine}

const avatar = createAvatar(${exportConfig.varName}, ${JSON.stringify(optionsObj, null, 2)});

// 输出矢量 SVG 字符串或 Data URI
const svg = avatar.toString();
const dataUri = avatar.toDataUri();`;
  }

  return `import { renderVector } from '@vectorkit/vector-core';
${importLine}

const result = renderVector(${exportConfig.varName}, ${JSON.stringify(optionsObj, null, 2)});

// 输出独立 SVG 字符串或 Data URI（零第三方头像库依赖）
const svg = result.svg;
const dataUri = result.dataUri;`;
}

export function buildInstallCommand(styleId: SvgStyleId, mode: 'standalone' | 'collection'): string {
  const plugin = getStylePlugin(styleId);
  const exportConfig = getStyleCodeExportConfig(styleId);

  if (plugin?.source === 'dicebear' && mode === 'collection') {
    return 'npm install @dicebear/core @dicebear/collection';
  }
  return exportConfig.installCommand;
}
