// A laser engraver: ink that cools from white-hot to char, and sparks flying off the pen head
import { expandBox, TegakiEngine, unionBoxes, type TegakiPlugin } from 'tegaki/core';
import hersheyScript from 'tegaki/fonts/hershey-script';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** The burn's colour `age` seconds after the beam passed: white, yellow, orange, then char. */
function heat(age: number): string {
  const k = Math.min(1, Math.max(0, age / 1.6));
  const hue = 55 - 45 * k;
  const light = 96 - 78 * k;
  const sat = 100 - 70 * k;
  return `hsl(${hue} ${sat}% ${light}%)`;
}

// The paint style can be a function of draw progress: here, of how long ago the beam was there.
const cooling: TegakiPlugin = {
  name: 'cooling',
  paint(s, next) {
    const { start, duration } = s.stroke;
    next({ ...s, style: (t: number) => heat(s.frame.time - (start + duration * t)) });
  },
};

// A bright point at every beam head, with sparks thrown off it; the sparks change every 1/30 s.
const sparks: TegakiPlugin = {
  name: 'sparks',
  bounds: ({ strokes, fontSize }) => expandBox(unionBoxes(strokes.map((s) => s.path.bounds())), fontSize * 0.35),
  overlay({ ctx, frame, fontSize, random }) {
    for (const s of frame.active) {
      const { x, y } = s.head;
      const r = fontSize * 0.12;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
      glow.addColorStop(0, 'rgba(255, 255, 240, 1)');
      glow.addColorStop(0.3, 'rgba(255, 200, 90, 0.8)');
      glow.addColorStop(1, 'rgba(255, 120, 20, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      const rand = random(`${s.id}:${Math.floor(frame.time * 30)}`);
      ctx.strokeStyle = 'rgba(255, 210, 120, 0.9)';
      ctx.lineWidth = Math.max(1, fontSize / 140);
      for (let i = 0; i < 7; i++) {
        const a = rand() * Math.PI * 2;
        const d = fontSize * (0.05 + rand() * 0.25);
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * d * 0.4, y + Math.sin(a) * d * 0.4);
        ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
        ctx.stroke();
      }
    }
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The ink’s colour is a function of draw progress: how long ago the beam passed that point.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '58px' : '120px';
  container.style.textAlign = 'center';
  // Brushed steel.
  container.parentElement!.style.background =
    'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 3px), linear-gradient(160deg, #6b7280, #3f4551 55%, #2b2f38)';

  stage.own(
    new TegakiEngine(container, {
      text: 'Forged',
      font: hersheyScript,
      time: { mode: 'uncontrolled', loop: true, loopGap: 1.2 },
      pressure: 0,
      timing: { strokeEasing: (t) => t, glyphGap: 0.05 },
      plugins: [cooling, sparks],
    }),
  );

  stage.say('paint style = f(progress) · overlay sparks with random(key)');
  return stage.dispose;
};

export default mount;
