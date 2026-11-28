// The mipmaps argument: a shrunken checkerboard shimmers into moiré without them
import { ShaderMount, getShaderColorFromString, waterFragmentShader, type WaterUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadPicture } from '../../shared/images.ts';
import { slider } from '../../shared/panel.ts';

const MODES = [
  { caption: 'mipmaps: []', mipmaps: [] },
  { caption: "mipmaps: ['u_image']", mipmaps: ['u_image'] },
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: MODES.map((m) => m.caption) });
  const grid = await loadPicture('grid');
  if (ctx.signal.aborted) return () => stage.dispose();

  // The water filter with its effects turned down to almost nothing shows the image nearly as is.
  const uniforms = {
    u_image: grid,
    u_colorBack: getShaderColorFromString('#000000'),
    u_colorHighlight: getShaderColorFromString('#ffffff'),
    u_highlights: 0,
    u_layering: 0,
    u_edges: 0,
    u_waves: 0.05,
    u_caustic: 0,
    u_size: 1,
    ...objectSizing({ fit: 'cover', scale: 0.8 }),
  } satisfies WaterUniforms;
  // Uniforms named in the 9th argument get generateMipmap() and trilinear filtering.
  const mounts = MODES.map((m, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, waterFragmentShader, uniforms, undefined, 0.5, 0, stage.minPixelRatio, stage.maxPixelCount, m.mipmaps)),
  );
  const zoom = (s: number): void => mounts.forEach((m) => m.setUniforms({ u_scale: s }));
  slider(stage.panel, 'scale', { min: 0.1, max: 1, value: 0.8 }, zoom);
  if (stage.preview) stage.loop((t) => zoom(0.75 + 0.2 * Math.sin(t * 0.6)));
  return () => stage.dispose();
};

export default mount;
