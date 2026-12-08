// Num.seed makes random reproducible: pick a seed and the same points, the same colours, come back every time
import { CanvasSpace, Color, Create, Num, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SEEDS = ['apple', 'basalt', 'comet', 'dune', 'ember'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type any seed, or press a name: the constellation for a seed is always identical.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0b0e1a', retina: true }));
  const form = space.getForm();

  let seed = SEEDS[0]!;
  let pts: Group | null = null;
  let hues: number[] = [];
  let sizes: number[] = [];
  let first = 0;

  // Seed right before drawing from Num.random: the same seed always yields the same numbers.
  const build = (): void => {
    Num.seed(seed);
    pts = Create.distributeRandom(space.innerBound, stage.preview ? 24 : 48);
    hues = pts.map(() => Num.random() * 360);
    sizes = pts.map(() => 3 + Num.random() * 6);
    Num.seed(seed);
    first = Num.random();
    if (stage.preview) stage.say(`Num.seed("${seed}")`);
  };

  space.add({
    start: build,
    animate: (time) => {
      if (!pts) return;
      const pulse = Num.cycle((time % 3000) / 3000);
      pts.forEach((p, i) => {
        form.fillOnly(Color.oklch(0.75, 0.16, hues[i]!).toMode('rgb', true).hex).point(p, sizes[i]! * (0.6 + pulse * 0.4), 'circle');
        if (i > 0) form.strokeOnly('rgba(255,255,255,0.07)', 1).line([pts![i - 1]!, p]);
      });
      if (!stage.preview) form.font(14).fillOnly('#f4f1e8').text([10, space.height - 12], `Num.seed("${seed}")`);
      stage.info(`Num.seed("${seed}") → first Num.random() = ${first.toFixed(6)}`);
    },
  });

  space.bindMouse().bindTouch().play();
  stage.text('Seed', { value: seed, onChange: (v) => ((seed = v), build()) });
  for (const s of SEEDS) stage.button(s, { onClick: () => ((seed = s), build()) });
  // Cards pick a new seed now and then so the layout visibly changes.
  stage.every(2200, () => {
    if (!stage.preview) return;
    seed = SEEDS[(SEEDS.indexOf(seed) + 1) % SEEDS.length]!;
    build();
  });
  if (!stage.preview) stage.say('Num.seed("apple") → Create.distributeRandom → Num.random');
  return stage.dispose;
};

export default mount;
