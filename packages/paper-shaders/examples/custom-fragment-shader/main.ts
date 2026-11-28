// ShaderMount running hand-written GLSL; switching shaders rebuilds the mount
import { ShaderMount, getShaderColorFromString } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { colour, presets, slider } from '../../shared/panel.ts';
import { SHADERS } from './shaders.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  // Only the uniforms the custom GLSL declares, plus the sizing ones the vertex stage reads.
  let uniforms = { u_tint: getShaderColorFromString('#ff7a45'), u_amount: 8, ...objectSizing() };
  const build = (glsl: string): ShaderMount =>
    stage.own(new ShaderMount(stage.box, glsl, uniforms, undefined, 1, 0, stage.minPixelRatio, stage.maxPixelCount));

  // The fragment shader is fixed at construction: a different program means dispose() and a new mount.
  let shader = build(SHADERS[0]!.glsl);
  const show = presets(stage.panel, SHADERS, (s) => {
    stage.release(shader);
    shader = build(s.glsl);
  });
  colour(stage.panel, 'u_tint', '#ff7a45', (c) => {
    uniforms = { ...uniforms, u_tint: getShaderColorFromString(c) };
    shader.setUniforms({ u_tint: uniforms.u_tint });
  });
  slider(stage.panel, 'u_amount', { min: 1, max: 20, step: 0.5, value: 8 }, (v) => {
    uniforms = { ...uniforms, u_amount: v };
    shader.setUniforms({ u_amount: v });
  });
  if (stage.preview) {
    let i = 0;
    stage.every(2500, () => show((i = (i + 1) % SHADERS.length)));
  }
  return () => stage.dispose();
};

export default mount;
