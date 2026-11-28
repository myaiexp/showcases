// A swimming-pool floor: tiles under moving water and caustic light
import { ShaderMount, getShaderColorFromString, waterFragmentShader, type WaterUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadPicture } from '../../shared/images.ts';
import { slider } from '../../shared/panel.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const tiles = await loadPicture('tiles');
  if (ctx.signal.aborted) return () => stage.dispose();

  const uniforms = {
    u_image: tiles,
    u_colorBack: getShaderColorFromString('#0d5c7a'),
    u_colorHighlight: getShaderColorFromString('#ffffff'),
    u_highlights: 0.12,
    u_layering: 0.5,
    u_edges: 0.8,
    u_waves: 0.35,
    u_caustic: 0.25,
    u_size: 1,
    ...objectSizing({ fit: 'cover' }),
  } satisfies WaterUniforms;
  const water = stage.own(
    new ShaderMount(stage.box, waterFragmentShader, uniforms, undefined, 1, 0, stage.minPixelRatio, stage.maxPixelCount, ['u_image']),
  );

  slider(stage.panel, 'caustic', { min: 0, max: 1, value: 0.25 }, (v) => water.setUniforms({ u_caustic: v }));
  slider(stage.panel, 'waves', { min: 0, max: 1, value: 0.35 }, (v) => water.setUniforms({ u_waves: v }));
  slider(stage.panel, 'highlights', { min: 0, max: 1, value: 0.12 }, (v) => water.setUniforms({ u_highlights: v }));
  slider(stage.panel, 'size', { min: 0.1, max: 2, value: 1 }, (v) => water.setUniforms({ u_size: v }));
  slider(stage.panel, 'speed', { min: 0, max: 3, value: 1 }, (v) => water.setSpeed(v));
  return () => stage.dispose();
};

export default mount;
