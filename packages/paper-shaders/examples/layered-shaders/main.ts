// Two ShaderMounts stacked: a transparent dot grid over a mesh gradient
import {
  ShaderMount,
  DotGridShapes,
  dotGridFragmentShader,
  getShaderColorFromString,
  meshGradientFragmentShader,
  type DotGridUniforms,
  type MeshGradientUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing, patternSizing } from '../../shared/sizing.ts';
import { slider } from '../../shared/panel.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  // Each mount owns one element; the dot grid's element is a child of the gradient's, so its
  // canvas stacks above the gradient's canvas.
  const top = h('div', { class: 'top' });
  stage.box.append(top);

  const colors = ['#0b132b', '#1c2541', '#3a506b', '#5bc0be', '#f25f5c'];
  const gradient = {
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_distortion: 1,
    u_swirl: 0.6,
    u_grainMixer: 0,
    u_grainOverlay: 0,
    ...objectSizing({ fit: 'cover' }),
  } satisfies MeshGradientUniforms;
  stage.own(new ShaderMount(stage.box, meshGradientFragmentShader, gradient, undefined, 0.5, 0, stage.minPixelRatio, stage.maxPixelCount));

  // colorBack with alpha 0 makes everything between the dots see-through.
  const dots = {
    u_colorBack: getShaderColorFromString('#00000000'),
    u_colorFill: getShaderColorFromString('#ffffffcc'),
    u_colorStroke: getShaderColorFromString('#ffffff'),
    u_dotSize: 3,
    u_gapX: 22,
    u_gapY: 22,
    u_strokeWidth: 0,
    u_sizeRange: 0.6,
    u_opacityRange: 0.7,
    u_shape: DotGridShapes.circle,
    ...patternSizing(),
  } satisfies DotGridUniforms;
  const grid = stage.own(new ShaderMount(top, dotGridFragmentShader, dots, undefined, 0, 0, stage.minPixelRatio, stage.maxPixelCount));

  slider(stage.panel, 'dot gap', { min: 8, max: 60, value: 22 }, (v) => grid.setUniforms({ u_gapX: v, u_gapY: v }));
  slider(stage.panel, 'dot size', { min: 1, max: 12, step: 0.5, value: 3 }, (v) => grid.setUniforms({ u_dotSize: v }));
  slider(stage.panel, 'sizeRange', { min: 0, max: 1, value: 0.6 }, (v) => grid.setUniforms({ u_sizeRange: v }));
  // The dot grid is static, so the card breathes its gap.
  if (stage.preview) stage.loop((t) => grid.setUniforms({ u_gapX: 18 + 6 * Math.sin(t), u_gapY: 18 + 6 * Math.sin(t) }));
  return () => stage.dispose();
};

export default mount;
