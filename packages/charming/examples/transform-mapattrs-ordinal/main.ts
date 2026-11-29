// cm.mapAttrs with cm.scaleOrdinal: category to lane and category to colour
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const KINDS = ['build', 'test', 'deploy', 'alert'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  interface Ev {
    kind: string;
    x: number;
    r: number;
  }
  const events: Ev[] = [];
  let seed = 0;
  stage.every(260, () => {
    events.push({ kind: KINDS[Math.floor(Math.random() * KINDS.length)]!, x: width + 10, r: 3 + Math.random() * 7 });
    seed++;
  });
  const lanes = KINDS.map((_, i) => 50 + ((height - 100) / (KINDS.length - 1)) * i);

  stage.loop(() => {
    for (const e of events) e.x -= 1.6;
    while (events.length && events[0]!.x < -10) events.shift();
    root.append(cm.clear, { fill: INK });
    root
      .data(events)
      // Both y and fill hold the category here; the transform turns it into pixels and a colour.
      .append(cm.circle, { x: (e) => e.x, y: (e) => e.kind, r: (e) => e.r, fill: (e) => e.kind })
      .transform(cm.mapAttrs, {
        y: { scale: cm.scaleOrdinal, domain: KINDS, range: lanes },
        fill: { scale: cm.scaleOrdinal, domain: KINDS, range: ['#7dd3fc', '#5eead4', '#fcd34d', '#f87171'] },
      });
    root.data(KINDS).append(cm.text, { text: (d) => d, x: 8, y: (_, i) => lanes[i]! - 14, fill: '#6b7686', fontSize: stage.preview ? 9 : 12, fontFamily: 'monospace' });
    root.render();
    if (seed === 1 && !stage.preview) stage.say('scale: cm.scaleOrdinal  domain: kinds  range: lanes / colours');
  });

  return stage.dispose;
};

export default mount;
