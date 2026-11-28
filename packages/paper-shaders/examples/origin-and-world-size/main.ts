// World size fixes the graphic; originX/originY pin it within the box
import { ShaderMount, ShaderFitOptions, smokeRingFragmentShader } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ringLook } from '../../shared/subjects.ts';
import { slider } from '../../shared/panel.ts';

const ORIGINS = [0, 0.5, 1];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: ORIGINS.map((o) => `originX ${o}`) });
  const look = await ringLook();
  if (ctx.signal.aborted) return () => stage.dispose();
  const world = stage.preview ? 60 : 160;

  const mounts = ORIGINS.map((originX, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        smokeRingFragmentShader,
        {
          ...look,
          u_fit: ShaderFitOptions.none,
          u_worldWidth: world, // a world smaller than the box…
          u_worldHeight: world,
          u_originX: originX, // …sits at this point of it: 0 left, 1 right
          u_originY: 0.5, // 0 top, 1 bottom
          u_scale: 1,
          u_rotation: 0,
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
  const setY = (y: number): void => mounts.forEach((m) => m.setUniforms({ u_originY: y }));
  slider(stage.panel, 'originY (all)', { min: 0, max: 1, value: 0.5 }, setY);
  slider(stage.panel, 'world size', { min: 40, max: 400, step: 10, value: world }, (w) =>
    mounts.forEach((m) => m.setUniforms({ u_worldWidth: w, u_worldHeight: w })),
  );
  if (stage.preview) stage.loop((t) => setY(0.5 + 0.5 * Math.sin(t * 0.9)));
  return () => stage.dispose();
};

export default mount;
