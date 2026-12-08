// Create.distributeRandom beside Create.sampling with the same number of points: clumps against blue noise
import { CanvasSpace, Create, Num, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Circles show the minimum spacing. Red circles overlap another: random points clump, sampled points never do.' });
  const radius = stage.preview ? 15 : 22;
  let run = 0;
  const stats: Record<string, string> = {};

  const side = (label: string, sampled: boolean): void => {
    const space = stage.own(new CanvasSpace(stage.pane({ label })).setup({ bgcolor: '#0e1220', retina: true }));
    const form = space.getForm();
    let pts: Group | null = null;
    let hit: boolean[] = [];

    const build = (): void => {
      Num.seed('create-random-vs-sampling-' + run);
      const blue = Create.sampling(space.innerBound, radius);
      const set = sampled ? blue : Create.distributeRandom(space.innerBound, blue.length);
      // Mark every point that sits closer than `radius` to another one.
      hit = set.map((p, i) => set.some((q, j) => i !== j && p.$subtract(q).magnitude() < radius - 0.01));
      pts = set;
      stats[label] = `${label}: ${set.length} points, ${hit.filter(Boolean).length} overlap another`;
    };

    space.add({
      start: build,
      animate: () => {
        if (!pts) return;
        pts.forEach((p, i) => {
          form.fillOnly(hit[i] ? 'rgba(255,90,90,0.28)' : 'rgba(120,200,255,0.16)').point(p, radius / 2, 'circle');
          form.fillOnly(hit[i] ? '#ff8080' : '#bfe6ff').point(p, 2.5, 'circle');
        });
        stage.info(Object.values(stats).join('\n'));
      },
    });
    space.bindMouse().bindTouch().play();
    stage.every(3200, () => {
      if (!sampled) run++;
      build();
    });
  };

  side(stage.preview ? 'random' : 'Create.distributeRandom', false);
  side(stage.preview ? 'sampling' : 'Create.sampling', true);
  stage.say(stage.preview ? 'distributeRandom vs sampling' : 'same count: distributeRandom(bound, n) and sampling(bound, radius)');
  return stage.dispose;
};

export default mount;
