// A note in Caveat, then a signature in Parisienne written by a pen drawn at the ink's head
import {
  annotatePlugin,
  expandBox,
  TegakiEngine,
  taperPlugin,
  unionBoxes,
  variationPlugin,
  type TegakiPlugin,
} from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import parisienne from 'tegaki/fonts/parisienne';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A fountain pen at every pen head: drawn with canvas paths, turned to the stroke's direction.
const fountainPen: TegakiPlugin = {
  name: 'fountain-pen',
  // The pen reaches past the ink, so grow the canvas to hold it.
  bounds: ({ strokes, fontSize }) => expandBox(unionBoxes(strokes.map((s) => s.path.bounds())), fontSize * 0.9),
  overlay({ ctx, frame, fontSize }) {
    const len = fontSize * 0.9;
    for (const { head } of frame.active) {
      ctx.save();
      ctx.translate(head.x, head.y);
      // Lean the pen up and to the right, swinging a little with the direction of travel.
      ctx.rotate(-Math.PI / 4 + Math.sin(head.angle) * 0.12);
      ctx.fillStyle = '#c9a24a'; // nib
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * 0.09, -len * 0.2);
      ctx.lineTo(-len * 0.09, -len * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1b2540'; // barrel
      ctx.beginPath();
      ctx.roundRect(-len * 0.08, -len, len * 0.16, len * 0.8, len * 0.05);
      ctx.fill();
      ctx.restore();
    }
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The signature waits for the note: its engine starts paused and plays once the note’s onComplete fires.' });
  const container = stage.pane({ paper: true, align: 'start' });
  const big = stage.preview ? 1 : 2;
  container.style.paddingTop = `${14 * big}px`;

  const note = document.createElement('div');
  note.style.fontSize = `${22 * big}px`;
  const signature = document.createElement('div');
  signature.style.cssText = `font-size:${44 * big}px;text-align:right;padding-right:6%`;
  container.append(note, signature);

  // Each engine reports its end through onComplete; the script below waits on them in turn.
  let noteWritten = (): void => {};
  let signed = (): void => {};
  const until = (set: (done: () => void) => void): Promise<void> => new Promise((resolve) => set(resolve));

  const writer = stage.own(
    new TegakiEngine(note, {
      text: 'Thank you for a lovely evening.\nSee you soon,',
      font: caveat,
      time: { mode: 'uncontrolled', speed: 1.6 },
      plugins: [fountainPen],
      onComplete: () => noteWritten(),
    }),
  );

  // The signature starts paused: it plays once the note is written.
  const signer = stage.own(
    new TegakiEngine(signature, {
      text: 'Ada',
      font: parisienne,
      time: { mode: 'uncontrolled', playing: false, speed: 0.8 },
      seed: 7,
      plugins: [
        variationPlugin(variationPlugin.presets.Signature),
        taperPlugin({ startLength: 0.05, endLength: 0.3 }),
        annotatePlugin({ mark: 'underline', color: '#1f2a44', roughness: 0.8, width: 0.03 }),
        fountainPen,
      ],
      onComplete: () => signed(),
    }),
  );

  stage.play(async () => {
    for (;;) {
      signer.pause();
      signer.seek(0);
      const noteDone = until((done) => (noteWritten = done));
      writer.restart();
      await noteDone;
      const signDone = until((done) => (signed = done));
      signer.restart();
      await signDone;
      await stage.wait(2600);
    }
  });

  stage.say('overlay + bounds: a pen at frame.active heads');
  return stage.dispose;
};

export default mount;
