// A loading indicator: metaballs gather into one blob as a progress counter climbs
import { ShaderMount, getShaderColorFromString, getShaderNoiseTexture, metaballsFragmentShader, type MetaballsUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, panel: false });
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();
  const label = h('div', { class: 'pct' }, '0%');
  stage.box.append(label);

  const colors = ['#6e33cc', '#ff5500', '#ffc105', '#f585ff'];
  const uniforms = {
    u_colorBack: getShaderColorFromString('#0a0a0f'),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_count: 10,
    u_size: 0.83,
    u_noiseTexture: noise,
    ...objectSizing({ scale: 0.7 }),
  } satisfies MetaballsUniforms;
  const blobs = stage.own(new ShaderMount(stage.box, metaballsFragmentShader, uniforms, undefined, 1, 0, stage.minPixelRatio, stage.maxPixelCount));

  // Progress drives two uniforms: fewer, bigger balls as the load completes, then a reset.
  const DURATION = 6;
  stage.loop((t) => {
    const p = Math.min(1, (t % (DURATION + 1)) / DURATION);
    label.textContent = `${Math.round(p * 100)}%`;
    blobs.setUniforms({ u_count: 10 - 8 * p, u_size: 0.6 + 0.4 * p });
  });
  return () => stage.dispose();
};

export default mount;
