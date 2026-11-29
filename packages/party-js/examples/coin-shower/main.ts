// Coin shower: custom-drawn coins that flip around their vertical axis and glint
import { type Color, cone, createEffect, drag, emitFrom, fade, gravity, measureTarget, randomOrientation, randomSpin, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A coin face in shape space. fillStyle arrives already lit, so the whole coin darkens edge-on;
// the rim and the star are drawn on top in translucent black, which darkens with it.
const coinShape = {
  type: 'custom' as const,
  draw(g: CanvasRenderingContext2D) {
    g.beginPath();
    g.arc(0, 0, 0.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgb(90 50 0 / 0.35)';
    g.beginPath();
    g.arc(0, 0, 0.5, 0, Math.PI * 2);
    g.arc(0, 0, 0.4, 0, Math.PI * 2, true);
    g.fill();
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.1 : 0.24;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.fill();
  },
};

// Gold that goes dark when tilted away and flashes almost white when it faces the light:
// a custom LightingFn gets the particle's colour and how directly it faces the light (-1…1).
function goldLighting(c: Readonly<Color>, coefficient: number): Color {
  const facing = Math.abs(coefficient);
  const flash = facing ** 12; // short: 0.9 ** 12 is 0.28
  return { ...c, l: c.l * (0.35 + 0.75 * facing) + flash * 0.25, a: c.a * (1 - flash), b: c.b * (1 - flash * 0.7) };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, hint: 'Open the chest.' });
  const chest = stage.button('Open the chest');
  chest.style.marginTop = stage.preview ? '110px' : '260px';
  let total = 0;

  chest.addEventListener('click', () => {
    const { origin, area } = measureTarget(chest, stage.canvas);
    const effect = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin,
        // Three quick handfuls, a tenth of a second apart.
        schedule: { bursts: [{ count: 14 }, { time: 0.1, count: 12 }, { time: 0.2, count: 10 }] },
        particleInit: {
          position: emitFrom(area),
          velocity: cone(90, 28, range(520, 760)),
          // Coins turn only around the vertical axis, so they flip edge-on and back.
          orientation: randomOrientation({ x: 0, y: 1, z: 0 }),
          angularVelocity: randomSpin(360, 900, { x: 0, y: 1, z: 0 }),
          size: range(16, 24),
          color: 'oklch(0.8 0.15 85)',
          shape: coinShape,
          lifetime: range(1.8, 2.4),
        },
        behaviors: [gravity(1100), drag(0.6), fade(0, 0.4)],
        lighting: goldLighting,
      }),
    );
    void effect.finished.then((result) => {
      if (result === 'completed') stage.say(`${(total += 36)} coins caught`);
    });
  });

  stage.demo(1900, () => stage.press(chest));
  return stage.dispose;
};

export default mount;
