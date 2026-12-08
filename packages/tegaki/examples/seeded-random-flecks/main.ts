// seededRandom(seed, key): the same numbers every time, so painted flecks do not flicker
import { seededRandom, type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const flecks: TegakiPlugin = {
  name: 'ink-flecks',
  overlay({ ctx, frame, color }) {
    ctx.fillStyle = color;
    for (const s of frame.strokes) {
      if (s.state === 'pending') continue;
      // The key is the stroke's id, so each stroke gets its own sequence, the same on every frame.
      const random = seededRandom(s.seed, s.id);
      for (let i = 0; i < 6; i++) {
        const at = s.path.pointAt(Math.min(random(), s.progress)); // along the part drawn so far
        const [dx, dy, r] = [(random() - 0.5) * 30, (random() - 0.5) * 30, 0.8 + random() * 1.6];
        ctx.beginPath();
        ctx.arc(at.x + dx, at.y + dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },
};

const sample = (seed: number, key: string): string => {
  const random = seededRandom(seed, key);
  return [random(), random(), random()].map((n) => n.toFixed(4)).join('  ');
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change the engine seed: every stroke’s flecks move, then hold still again. Within one seed the pattern never shimmers.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '120px';

  const engine = stage.own(new TegakiEngine(box, { text: 'Flecks', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 1.5 }, plugins: [flecks] }));

  stage.info(
    `seededRandom(1, 'a')  ${sample(1, 'a')}\nseededRandom(1, 'a')  ${sample(1, 'a')}   same seed and key, same numbers\n` +
      `seededRandom(2, 'a')  ${sample(2, 'a')}   another seed\nseededRandom(1, 'b')  ${sample(1, 'b')}   another key`,
  );
  stage.slider('engine seed', { min: 0, max: 20, step: 1, value: 0, onInput: (seed) => engine.update({ seed }) });
  if (stage.preview) stage.every(2500, (i) => engine.update({ seed: i + 1 }));

  stage.say('seededRandom(stroke.seed, stroke.id)');
  return stage.dispose;
};

export default mount;
