// u_fit: one 400×400 world drawn at its own size, contained, or covering
import { ShaderMount, ShaderFitOptions, smokeRingFragmentShader, type ShaderFit } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ringLook } from '../../shared/subjects.ts';

const FITS: ShaderFit[] = ['none', 'contain', 'cover'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: FITS.map((f) => `fit: '${f}'`), panel: false });
  const look = await ringLook();
  if (ctx.signal.aborted) return () => stage.dispose();

  const mounts = FITS.map((fit, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        smokeRingFragmentShader,
        {
          ...look,
          u_fit: ShaderFitOptions[fit], // none 0, contain 1, cover 2
          u_worldWidth: 400, // the graphic's virtual size in CSS px…
          u_worldHeight: 400, // …which 'none' draws as is
          u_scale: 1,
          u_rotation: 0,
          u_originX: 0.5,
          u_originY: 0.5,
          u_offsetX: 0,
          u_offsetY: 0,
        },
        undefined,
        0.5,
        0,
        stage.minPixelRatio,
        stage.maxPixelCount,
      ),
    ),
  );
  // A card's boxes are much smaller than 400px; shrinking and growing the world shows each rule.
  if (stage.preview) stage.loop((t) => {
    const w = 120 + 100 * Math.sin(t * 0.8);
    mounts.forEach((m) => m.setUniforms({ u_worldWidth: w, u_worldHeight: w }));
  });
  return () => stage.dispose();
};

export default mount;
