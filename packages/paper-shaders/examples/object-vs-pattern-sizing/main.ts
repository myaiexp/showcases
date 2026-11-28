// Object sizing scales with its box; pattern sizing extends
import {
  ShaderMount,
  ShaderFitOptions,
  defaultObjectSizing,
  defaultPatternSizing,
  getShaderColorFromString,
  getShaderNoiseTexture,
  voronoiFragmentShader,
  type ShaderSizingParams,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadImage } from '../../shared/images.ts';
import './style.css';

const SIZINGS: [string, Required<ShaderSizingParams>][] = [
  ['defaultObjectSizing (fit contain)', defaultObjectSizing],
  ['defaultPatternSizing (fit none)', defaultPatternSizing],
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: SIZINGS.map(([name]) => name), panel: false });
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();
  const colors = ['#ff8247', '#ffe53d'];

  SIZINGS.forEach(([, s], i) => {
    const uniforms = {
      u_colors: colors.map(getShaderColorFromString),
      u_colorsCount: colors.length,
      u_stepsPerColor: 3,
      u_colorGlow: getShaderColorFromString('#ffffff'),
      u_colorGap: getShaderColorFromString('#2e0000'),
      u_distortion: 0.4,
      u_gap: 0.04,
      u_glow: 0,
      u_noiseTexture: noise,
      u_fit: ShaderFitOptions[s.fit],
      u_scale: s.scale,
      u_rotation: s.rotation,
      u_originX: s.originX,
      u_originY: s.originY,
      u_offsetX: s.offsetX,
      u_offsetY: s.offsetY,
      u_worldWidth: s.worldWidth,
      u_worldHeight: s.worldHeight,
    };
    stage.own(new ShaderMount(stage.panes[i]!.box, voronoiFragmentShader, uniforms, undefined, 0.5, 0, stage.minPixelRatio, stage.maxPixelCount));
  });

  // Grow and shrink both boxes; each ShaderMount's ResizeObserver resizes its canvas.
  stage.loop((t) => {
    const k = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.8));
    for (const pane of stage.panes) pane.box.style.width = `${k * 100}%`;
  });
  return () => stage.dispose();
};

export default mount;
