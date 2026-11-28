// Mesh Gradient: colour spots drifting under organic and vortex distortion, with its presets
import {
  ShaderMount,
  getShaderColorFromString,
  meshGradientFragmentShader,
  meshGradientMeta,
  type MeshGradientUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { colourList, heading, presets, slider } from '../../shared/panel.ts';

// The four presets the React package ships (meshGradientPresets), minus the sizing they share.
const PRESETS = [
  { name: 'Default', speed: 1, colors: ['#e0eaff', '#241d9a', '#f75092', '#9f50d3'], distortion: 0.8, swirl: 0.1, rotation: 0 },
  { name: 'Ink', speed: 1, colors: ['#ffffff', '#000000'], distortion: 1, swirl: 0.2, rotation: 90 },
  { name: 'Purple', speed: 0.6, colors: ['#aaa7d7', '#3c2b8e'], distortion: 1, swirl: 1, rotation: 0 },
  { name: 'Beach', speed: 0.1, colors: ['#bcecf6', '#00aaff', '#00f7ff', '#ffd447'], distortion: 0.8, swirl: 0.35, rotation: 0 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const first = PRESETS[0]!;

  const uniforms = {
    u_colors: first.colors.map(getShaderColorFromString),
    u_colorsCount: first.colors.length,
    u_distortion: first.distortion,
    u_swirl: first.swirl,
    u_grainMixer: 0,
    u_grainOverlay: 0,
    ...objectSizing(),
  } satisfies MeshGradientUniforms;
  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(stage.box, meshGradientFragmentShader, uniforms, undefined, first.speed, 0, stage.minPixelRatio, stage.maxPixelCount),
  );

  // Every prop is a uniform, so a preset is one setUniforms() call plus a speed.
  const colours = colourList(stage.panel, 'colors (up to 10 spots)', first.colors, { max: meshGradientMeta.maxColorCount }, (colors) =>
    shader.setUniforms({ u_colors: colors.map(getShaderColorFromString), u_colorsCount: colors.length }),
  );
  heading(stage.panel, 'Presets');
  const show = presets(stage.panel, PRESETS, (p) => {
    shader.setUniforms({
      u_colors: p.colors.map(getShaderColorFromString),
      u_colorsCount: p.colors.length,
      u_distortion: p.distortion,
      u_swirl: p.swirl,
      u_rotation: p.rotation,
    });
    shader.setSpeed(p.speed);
    colours.set(p.colors);
    rows.distortion.set(p.distortion);
    rows.swirl.set(p.swirl);
    rows.speed.set(p.speed);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    distortion: slider(stage.panel, 'distortion', { min: 0, max: 1, value: first.distortion }, (v) => shader.setUniforms({ u_distortion: v })),
    swirl: slider(stage.panel, 'swirl', { min: 0, max: 1, value: first.swirl }, (v) => shader.setUniforms({ u_swirl: v })),
    grainMixer: slider(stage.panel, 'grainMixer', { min: 0, max: 1, value: 0 }, (v) => shader.setUniforms({ u_grainMixer: v })),
    grainOverlay: slider(stage.panel, 'grainOverlay', { min: 0, max: 1, value: 0 }, (v) => shader.setUniforms({ u_grainOverlay: v })),
    speed: slider(stage.panel, 'speed', { min: -2, max: 2, value: first.speed }, (v) => shader.setSpeed(v)),
  };

  // A card has no buttons: it steps through the presets on its own.
  if (stage.preview) {
    let i = 0;
    stage.every(3500, () => show((i = (i + 1) % PRESETS.length)));
  }
  return () => stage.dispose();
};

export default mount;
