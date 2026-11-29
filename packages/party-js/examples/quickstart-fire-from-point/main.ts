// Quickstart: confetti from a point in page coordinates, wherever you click
import { confetti } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click anywhere in the pane.' });
  const { scene } = stage;
  scene.style.cursor = 'crosshair';

  scene.addEventListener('click', (event) => {
    // A target can be an element or a point in page coordinates (pixels from the document's top-left).
    stage.own(confetti({ x: event.pageX, y: event.pageY }, { canvas: stage.canvas, spread: 90 }));
  });

  // Cards have no pointer: the ghost sends the same click events.
  const spots: [number, number][] = [[0.25, 0.7], [0.7, 0.45], [0.45, 0.85], [0.8, 0.8]];
  let step = 0;
  stage.demo(1100, () => {
    const [fx, fy] = spots[step++ % spots.length]!;
    stage.ghost.click(stage.width * fx, stage.height * fy);
  });
  return stage.dispose;
};

export default mount;
