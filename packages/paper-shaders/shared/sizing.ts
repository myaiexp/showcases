// Sizing params to the nine sizing uniforms, mapped as the React wrappers do
import {
  defaultObjectSizing,
  defaultPatternSizing,
  ShaderFitOptions,
  type ShaderSizingParams,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';

/**
 * Every Paper shader declares u_fit, u_scale, u_rotation, u_originX/Y, u_offsetX/Y and
 * u_worldWidth/Height. The React components fill them from `defaultObjectSizing` (shapes
 * fitted into the box) or `defaultPatternSizing` (endless patterns, `fit: 'none'`), which
 * each component's own default preset spreads; the Sizing section writes them by hand.
 */
export function objectSizing(params: ShaderSizingParams = {}): ShaderSizingUniforms {
  return toUniforms({ ...defaultObjectSizing, ...params });
}

export function patternSizing(params: ShaderSizingParams = {}): ShaderSizingUniforms {
  return toUniforms({ ...defaultPatternSizing, ...params });
}

function toUniforms(p: Required<ShaderSizingParams>): ShaderSizingUniforms {
  return {
    u_fit: ShaderFitOptions[p.fit],
    u_scale: p.scale,
    u_rotation: p.rotation,
    u_originX: p.originX,
    u_originY: p.originY,
    u_offsetX: p.offsetX,
    u_offsetY: p.offsetY,
    u_worldWidth: p.worldWidth,
    u_worldHeight: p.worldHeight,
  };
}
