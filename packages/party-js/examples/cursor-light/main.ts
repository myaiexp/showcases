// Cursor light: a field of slowly turning tiles lit from wherever the pointer is
import { createEffect, createLighting, emitFrom, fade, measureTarget, pick, randomOrientation, randomSpin, range, scale } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, background: '#07080c', hint: 'Move the pointer over the tiles.' });
  const { width, height } = stage;
  const pointer = { x: width * 0.3, y: height * 0.3 }; // canvas px

  stage.scene.addEventListener('pointermove', (event) => {
    const { origin } = measureTarget({ x: event.pageX, y: event.pageY }, stage.canvas);
    Object.assign(pointer, origin);
  });

  stage.own(
    createEffect({
      canvas: stage.canvas,
      origin: { x: width / 2, y: height / 2 },
      // A pane full of tiles at once (one per ~3000 px²), then a trickle replaces the faded ones.
      schedule: { loops: Infinity, bursts: [{ count: Math.round((width * height) / 3000) }], rate: (width * height) / 30000 },
      particleInit: {
        position: emitFrom({ type: 'rect', width, height }),
        orientation: randomOrientation(),
        angularVelocity: randomSpin(15, 45),
        size: stage.preview ? range(10, 20) : range(16, 34),
        color: pick(['oklch(0.7 0.12 250)', 'oklch(0.72 0.13 200)', 'oklch(0.75 0.14 310)']),
        shape: pick([{ type: 'square', cornerRadius: 0.15 }, { type: 'polygon', sides: 3 }, { type: 'polygon', sides: 6 }]),
        lifetime: range(5, 9),
      },
      behaviors: [scale(0.6, 0), fade(0.6, 1.2)],
      // The light is a live direction in particle space (+y up, +z towards you), read every frame:
      // it points from the middle of the pane towards the pointer, tilted out of the screen.
      light: () => ({ x: (pointer.x - width / 2) / width, y: (height / 2 - pointer.y) / height, z: 0.35 }),
      // A low ambient makes tiles turned away almost black; a peak above 1 makes facing ones flare.
      lighting: createLighting({ ambient: 0.08, peak: 1.7 }),
    }),
  );

  if (stage.preview) {
    let t = 0;
    stage.every(40, () => {
      t += 0.04;
      stage.ghost.move(width / 2 + Math.cos(t) * width * 0.4, height / 2 + Math.sin(t * 1.3) * height * 0.4);
    });
  }
  return stage.dispose;
};

export default mount;
