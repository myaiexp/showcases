// Bubble bath: rising custom-drawn bubbles that pop when clicked
import { type Behavior, cone, createEffect, drag, emitFrom, fade, gravity, measureTarget, normal, range, scale, type Vec2 } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A bubble in shape space: a thin rim, a faint film and a highlight, all from the lit fillStyle.
const bubble = {
  type: 'custom' as const,
  draw(g: CanvasRenderingContext2D) {
    g.strokeStyle = g.fillStyle;
    g.lineWidth = 0.05;
    g.beginPath();
    g.arc(0, 0, 0.47, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha *= 0.12;
    g.fill();
    g.globalAlpha /= 0.12;
    g.lineWidth = 0.07;
    g.strokeStyle = 'rgb(255 255 255 / 0.8)';
    g.beginPath();
    g.arc(0, 0, 0.32, -2.6, -1.9);
    g.stroke();
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, background: 'linear-gradient(#10243a, #0a1420)', hint: 'Click a bubble to pop it.' });
  const origin = { x: stage.width / 2, y: stage.height + 30 };
  const clicks: Vec2[] = []; // in particle space, consumed by the pop behavior
  const popped: Vec2[] = []; // where a bubble actually popped, drained by a timer

  // Pop: a bubble under a click ends its life now (lifetime = age), and its position is noted.
  const pop: Behavior = (p) => {
    for (const c of clicks) {
      if (Math.hypot(p.position.x - c.x, p.position.y - c.y) < p.size / 2 + 4) {
        p.lifetime = p.age;
        popped.push({ x: p.position.x, y: p.position.y });
      }
    }
  };
  // Wobble: a sideways swing, with the bubble's own size as its phase.
  const wobble: Behavior = (p) => {
    p.velocity = { ...p.velocity, x: Math.cos(p.age * 2.2 + p.size) * 18 };
  };

  stage.own(
    createEffect({
      canvas: stage.canvas,
      origin,
      schedule: { loops: Infinity, rate: stage.preview ? 5 : 8 },
      particleInit: {
        position: emitFrom({ type: 'rect', width: stage.width * 0.8, height: 10 }),
        size: normal(stage.preview ? 22 : 34, 9),
        color: 'oklch(0.85 0.08 210)',
        shape: bubble,
        lifetime: range(6, 9),
      },
      behaviors: [gravity(-50), drag(0.9), wobble, pop, scale(0.3, 0.15), fade(0, 0.4)],
      lighting: null,
    }),
  );

  stage.scene.addEventListener('click', (event) => {
    const at = measureTarget({ x: event.pageX, y: event.pageY }, stage.canvas).origin;
    // canvas px (+y down) to particle space around the bubbles' origin (+y up)
    clicks.push({ x: at.x - origin.x, y: origin.y - at.y });
    stage.after(30, () => (clicks.length = 0)); // a click only counts for a few steps
  });

  // Droplets for every pop, as their own small burst at the bubble's last position.
  stage.every(30, () => {
    for (const at of popped.splice(0)) {
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x: origin.x + at.x, y: origin.y - at.y },
          schedule: { bursts: [{ count: 10 }] },
          particleInit: {
            velocity: cone(0, 180, range(80, 160)),
            size: range(2, 4),
            color: 'oklch(0.92 0.06 210)',
            shape: { type: 'circle' },
            lifetime: range(0.25, 0.45),
          },
          behaviors: [drag(4), fade(0, 0.2)],
          lighting: null,
        }),
      );
    }
  });

  if (stage.preview) {
    stage.every(650, () => stage.ghost.click(stage.width * (0.2 + 0.6 * Math.random()), stage.height * (0.15 + 0.5 * Math.random())));
  }
  return stage.dispose;
};

export default mount;
