// dispose() removes the canvas and frees the context; then a fresh mount
import { ShaderMount, getShaderColorFromString, getShaderNoiseTexture, metaballsFragmentShader, type MetaballsUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import { buttons } from '../../shared/panel.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();
  const status = h('div', { class: 'status' });
  stage.box.append(status);

  const colors = ['#ff5500', '#ffc105', '#6e33cc'];
  const uniforms = {
    u_colorBack: getShaderColorFromString('#00000000'),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_count: 8,
    u_size: 0.8,
    u_noiseTexture: noise,
    ...objectSizing({ scale: 0.8 }),
  } satisfies MetaballsUniforms;

  let shader: ShaderMount | null = null;
  const report = (): void => {
    const canvases = stage.box.querySelectorAll('canvas').length;
    status.textContent = `${shader ? 'mounted' : 'disposed'} · canvases in the element: ${canvases}`;
  };
  const toggle = (): void => {
    if (shader) {
      // Cancels the loop, deletes textures and program, loses the context, removes the canvas.
      stage.release(shader);
      shader = null;
    } else {
      shader = stage.own(new ShaderMount(stage.box, metaballsFragmentShader, uniforms, undefined, 1, 0, stage.minPixelRatio, stage.maxPixelCount));
    }
    report();
  };
  toggle();
  buttons(stage.panel, [['Dispose / remount', toggle]]);
  if (stage.preview) stage.every(1500, toggle);
  return () => stage.dispose();
};

export default mount;
