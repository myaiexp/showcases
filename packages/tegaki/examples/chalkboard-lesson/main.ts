// Chalk on a blackboard: strokes painted with a grainy pattern, boiling, and the answer circled
import { annotatePlugin, boilPlugin, seededRandom, TegakiEngine, type TegakiPlugin } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** A tile of chalk dust: white specks at random strengths, the same every load. */
function chalkTile(): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 48;
  const g = tile.getContext('2d')!;
  const rand = seededRandom(3, 'chalk');
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const a = rand();
      if (a < 0.25) continue; // gaps where the chalk skipped the board's grain
      g.fillStyle = `rgba(255, 252, 240, ${0.35 + a * 0.65})`;
      g.fillRect(x, y, 1, 1);
    }
  }
  return tile;
}

// The stroke's paint is a canvas pattern: every stroke is filled with the same dusty grain.
function chalk(): TegakiPlugin {
  const tile = chalkTile();
  let pattern: CanvasPattern | null = null;
  return {
    name: 'chalk',
    paint(s, next) {
      pattern ??= s.ctx.createPattern(tile, 'repeat');
      next({ ...s, style: pattern ?? s.style });
    },
  };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The boil keeps going after the sum is written: idle: true.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '60px' : '120px';
  container.style.textAlign = 'center';
  container.style.color = '#f3f0e3';
  const board = container.parentElement!;
  board.style.background = 'radial-gradient(ellipse at 40% 30%, #2f4a3a, #1d2f25 70%)';
  board.style.boxShadow = 'inset 0 0 0 8px #6b4a2b, inset 0 0 0 10px #3d2a17';

  stage.own(
    new TegakiEngine(container, {
      text: '2 + 2 = 4',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 2 },
      plugins: [
        boilPlugin(boilPlugin.presets.Sketchy),
        chalk(),
        // Words split on spaces, so the fifth word is the answer.
        annotatePlugin({ mark: 'circle', target: 'words', pick: 5, color: '#ffd86b', roughness: 0.9, width: 0.05 }),
      ],
    }),
  );

  stage.say('paint with a CanvasPattern · boilPlugin Sketchy · annotate circle');
  return stage.dispose;
};

export default mount;
