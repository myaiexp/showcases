// The …Meta limits, and metaballs filled up to its colour maximum
import {
  ShaderMount,
  colorPanelsMeta,
  gemSmokeMeta,
  getShaderColorFromString,
  getShaderNoiseTexture,
  godRaysMeta,
  grainGradientMeta,
  metaballsFragmentShader,
  metaballsMeta,
  meshGradientMeta,
  pulsingBorderMeta,
  voronoiMeta,
  type MetaballsUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import { heading } from '../../shared/panel.ts';
import './style.css';

// Colour arrays are fixed-size GLSL arrays (u_colors[maxColorCount]); longer lists don't fit.
const METAS = { meshGradientMeta, grainGradientMeta, colorPanelsMeta, gemSmokeMeta, godRaysMeta, voronoiMeta, pulsingBorderMeta, metaballsMeta };
const RAINBOW = ['#ff004c', '#ff8a00', '#ffe600', '#4cff00', '#00e5ff', '#2b6bff', '#a100ff', '#ff00c8'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();
  const counter = h('div', { class: 'counter' });
  stage.box.append(counter);
  heading(stage.panel, 'Limits exported by the package');
  stage.panel?.append(h('pre', { class: 'metas' }, Object.entries(METAS).map(([k, v]) => `${k} ${JSON.stringify(v)}`).join('\n')));

  const uniforms = {
    u_colorBack: getShaderColorFromString('#0b0b12'),
    u_colors: RAINBOW.map(getShaderColorFromString),
    u_colorsCount: 1,
    u_count: metaballsMeta.maxBallsCount,
    u_size: 0.6,
    u_noiseTexture: noise,
    ...objectSizing({ scale: 0.9 }),
  } satisfies MetaballsUniforms;
  const balls = stage.own(new ShaderMount(stage.box, metaballsFragmentShader, uniforms, undefined, 0.8, 0, stage.minPixelRatio, stage.maxPixelCount));

  // u_colorsCount says how many of the array's entries are used: step it up to the maximum.
  let n = 1;
  const step = (): void => {
    n = (n % metaballsMeta.maxColorCount) + 1;
    balls.setUniforms({ u_colorsCount: n });
    counter.textContent = `colors ${n} / ${metaballsMeta.maxColorCount} · balls ${metaballsMeta.maxBallsCount}`;
  };
  step();
  stage.every(1000, step);
  return () => stage.dispose();
};

export default mount;
