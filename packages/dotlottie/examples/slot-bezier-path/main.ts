// setBezierPathSlot on bezier-path.json: static shapes, and a keyframed morph
import { DotLottie, type BezierPath } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, codeBlock, color } from '../../shared/controls.ts';
import { rgb } from '../../shared/lottie.ts';
import { createStage } from '../../shared/stage.ts';

// Four vertices each (tangents i and o are relative to their vertex), so any two can morph.
const K = 55.2;
const SQUARE: BezierPath = { v: [[-60, -60], [60, -60], [60, 60], [-60, 60]], c: true };
const DIAMOND: BezierPath = { v: [[0, -75], [75, 0], [0, 75], [-75, 0]], c: true };
const CIRCLE: BezierPath = {
  v: [[0, -60], [60, 0], [0, 60], [-60, 0]], c: true,
  i: [[-K, 0], [0, -K], [K, 0], [0, K]], o: [[K, 0], [0, K], [-K, 0], [0, -K]],
};
const KITE: BezierPath = { v: [[0, -85], [45, 10], [0, 60], [-45, 10]], c: true };
const SHAPES: Record<string, BezierPath> = { square: SQUARE, diamond: DIAMOND, circle: CIRCLE, kite: KITE };

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, width: 360, hint: 'bezier-path.json starts as a triangle with the slots `shape_path` and `shape_color`.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await lottieJson('bezier-path'), autoplay: true, loop: true }));
  const label = caption(stage, 'triangle');
  const code = codeBlock(stage, '');

  const swap = (name: string): void => {
    dotLottie.setBezierPathSlot('shape_path', SHAPES[name]!);
    label.textContent = `setBezierPathSlot('shape_path', ${name})`;
    if (code) code.textContent = `setBezierPathSlot('shape_path', ${JSON.stringify(SHAPES[name])})`;
  };
  const morph = (from: string, to: string): void => {
    // The animation runs 60 frames: out to `to` at the half, back to `from` at the end.
    dotLottie.setBezierPathSlot('shape_path', [{ t: 0, s: SHAPES[from]! }, { t: 30, s: SHAPES[to]! }, { t: 59, s: SHAPES[from]! }]);
    label.textContent = `morph ${from} ↔ ${to}`;
  };
  for (const name of Object.keys(SHAPES)) button(stage, name, () => swap(name));
  button(stage, 'morph square ↔ circle', () => morph('square', 'circle'));
  color(stage, 'fill', '#ff0000', (hex) => dotLottie.setColorSlot('shape_color', [...rgb(hex), 1]));

  if (stage.preview) {
    const pairs = [['square', 'circle'], ['diamond', 'kite'], ['circle', 'diamond']] as const;
    let n = 0;
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      const [from, to] = pairs[n++ % pairs.length]!;
      morph(from, to);
      dotLottie.setColorSlot('shape_color', [...rgb(['#ff5d8f', '#06d6a0', '#ffd166'][n % 3]!), 1]);
      await stage.wait(2400);
    }, 0));
  }
  return stage.dispose;
};

export default mount;
