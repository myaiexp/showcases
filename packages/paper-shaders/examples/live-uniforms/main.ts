// The pointer drives swirl, distortion and the centre through setUniforms
import { ShaderMount, getShaderColorFromString, meshGradientFragmentShader, type MeshGradientUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panel: false, hint: 'Move the pointer over the gradient.' });
  const colors = ['#0a0f2c', '#2d5bff', '#00e0c6', '#fff6d6', '#ff4fa3'];
  const uniforms = {
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_distortion: 0.5,
    u_swirl: 0.5,
    u_grainMixer: 0,
    u_grainOverlay: 0,
    ...objectSizing({ fit: 'cover' }),
  } satisfies MeshGradientUniforms;
  const shader = stage.own(new ShaderMount(stage.box, meshGradientFragmentShader, uniforms, undefined, 0.4, 0, stage.minPixelRatio, stage.maxPixelCount));

  // setUniforms() takes only what changed; values equal to the last ones are skipped.
  const steer = (x: number, y: number): void =>
    shader.setUniforms({ u_swirl: x, u_distortion: 1 - y, u_offsetX: (x - 0.5) * 0.6, u_offsetY: (0.5 - y) * 0.6 });

  const onMove = (e: PointerEvent): void => {
    const r = stage.box.getBoundingClientRect();
    steer((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };
  stage.box.addEventListener('pointermove', onMove);
  stage.onDispose(() => stage.box.removeEventListener('pointermove', onMove));
  // A card has no pointer: a figure-eight path stands in for one.
  if (stage.preview) stage.loop((t) => steer(0.5 + 0.45 * Math.sin(t * 0.9), 0.5 + 0.4 * Math.sin(t * 1.8)));
  return () => stage.dispose();
};

export default mount;
