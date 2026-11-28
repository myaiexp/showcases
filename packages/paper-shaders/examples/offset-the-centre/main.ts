// u_offsetX and u_offsetY move the graphic's centre; drag the ring around the box
import { ShaderMount, ShaderFitOptions, smokeRingFragmentShader } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ringLook } from '../../shared/subjects.ts';
import { note } from '../../shared/panel.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press and drag inside the box.' });
  const look = await ringLook();
  if (ctx.signal.aborted) return () => stage.dispose();
  const ring = stage.own(
    new ShaderMount(
      stage.box,
      smokeRingFragmentShader,
      {
        ...look,
        u_fit: ShaderFitOptions.contain,
        u_scale: 0.6,
        u_rotation: 0,
        u_originX: 0.5,
        u_originY: 0.5,
        u_offsetX: 0, // -1…1, in units of the fitted graphic
        u_offsetY: 0,
        u_worldWidth: 0,
        u_worldHeight: 0,
      },
      undefined,
      0.5,
      0,
      stage.minPixelRatio,
      stage.maxPixelCount,
    ),
  );
  const readout = note(stage.panel, 'offsetX 0.00, offsetY 0.00');
  const move = (x: number, y: number): void => {
    ring.setUniforms({ u_offsetX: x, u_offsetY: y });
    if (readout) readout.textContent = `offsetX ${x.toFixed(2)}, offsetY ${y.toFixed(2)}`;
  };

  // Positive offsetY moves the graphic up, so screen y is flipped.
  const onMove = (e: PointerEvent): void => {
    if (!e.buttons) return;
    const r = stage.box.getBoundingClientRect();
    move(((e.clientX - r.left) / r.width - 0.5) * 2, (0.5 - (e.clientY - r.top) / r.height) * 2);
  };
  stage.box.addEventListener('pointermove', onMove);
  stage.box.addEventListener('pointerdown', onMove);
  stage.onDispose(() => {
    stage.box.removeEventListener('pointermove', onMove);
    stage.box.removeEventListener('pointerdown', onMove);
  });
  if (stage.preview) stage.loop((t) => move(0.6 * Math.cos(t), 0.5 * Math.sin(t)));
  return () => stage.dispose();
};

export default mount;
