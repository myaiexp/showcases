// preserveDrawingBuffer lets the canvas be read back as snapshots
import { ShaderMount, GrainGradientShapes, getShaderColorFromString, getShaderNoiseTexture, grainGradientFragmentShader, type GrainGradientUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import { buttons } from '../../shared/panel.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();
  const strip = h('div', { class: 'strip' });
  stage.box.append(strip);

  const colors = ['#7300ff', '#eba8ff', '#00bfff', '#2a00ff'];
  const uniforms = {
    u_colorBack: getShaderColorFromString('#000000'),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_softness: 0.5,
    u_intensity: 0.5,
    u_noise: 0.25,
    u_shape: GrainGradientShapes.corners,
    u_noiseTexture: noise,
    ...patternSizing(),
  } satisfies GrainGradientUniforms;
  // The 4th argument goes to canvas.getContext('webgl2', …). Without preserveDrawingBuffer the
  // buffer is cleared after each frame is shown, and toDataURL() reads back a blank image.
  const shader = stage.own(
    new ShaderMount(stage.box, grainGradientFragmentShader, uniforms, { preserveDrawingBuffer: true }, 1, 0, stage.minPixelRatio, stage.maxPixelCount),
  );

  const snap = async (): Promise<void> => {
    const still = await loadImage(shader.canvasElement.toDataURL('image/jpeg', 0.8));
    strip.prepend(still);
    while (strip.children.length > (stage.preview ? 3 : 6)) strip.lastElementChild!.remove();
  };
  buttons(stage.panel, [['Take a snapshot', () => void snap()]]);
  stage.every(stage.preview ? 1400 : 3000, () => void snap());
  return () => stage.dispose();
};

export default mount;
