// A timeline scrubber: setFrame() jumps, getCurrentFrame() reads back
import { ShaderMount, getShaderColorFromString, getShaderNoiseTexture, smokeRingFragmentShader, type SmokeRingUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import { buttons, slider } from '../../shared/panel.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();
  const clock = h('div', { class: 'clock' });
  stage.box.append(clock);

  const colors = ['#ffffff'];
  const uniforms = {
    u_colorBack: getShaderColorFromString('#000000'),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_noiseScale: 3,
    u_noiseIterations: 8,
    u_radius: 0.25,
    u_thickness: 0.65,
    u_innerShape: 0.7,
    u_noiseTexture: noise,
    ...objectSizing({ scale: 0.8 }),
  } satisfies SmokeRingUniforms;
  const ring = stage.own(new ShaderMount(stage.box, smokeRingFragmentShader, uniforms, undefined, 0, 0, stage.minPixelRatio, stage.maxPixelCount));

  const show = (): void => void (clock.textContent = `${(ring.getCurrentFrame() / 1000).toFixed(2)} s`);
  const scrub = slider(stage.panel, 'time (s)', { min: 0, max: 30, value: 0 }, (s) => {
    ring.setFrame(s * 1000);
    show();
  });
  let playing = false;
  buttons(stage.panel, [
    ['Play', () => ring.setSpeed(+(playing = true))],
    ['Pause', () => ring.setSpeed(+(playing = false))],
  ]);
  // While playing, the slider follows the shader's own clock.
  stage.loop(() => {
    if (playing) scrub.set(ring.getCurrentFrame() / 1000);
    show();
  });
  // A card scrubs back and forth like a hand on the timeline.
  if (stage.preview) stage.loop((t) => ring.setFrame(8000 + 6000 * Math.sin(t * 0.8)));
  return () => stage.dispose();
};

export default mount;
