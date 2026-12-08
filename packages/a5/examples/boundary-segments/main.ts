// cellToBoundary segments: more points per edge follow curved edges
import { cellToBoundary, cellToChildren } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

type Segments = number | 'auto';
const CHOICES: Segments[] = [1, 2, 'auto', 10];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn the globe. Compare 1 segment with 10 on resolution 0.' });
  const map = createMap(stage, { center: [10, 25] });

  let res = 1;
  let segments: Segments = 1;
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  const build = (): void => {
    const ids = cellToChildren(0n, res);
    rings = ids.map((id) => cellToBoundary(id, { segments }));
    stage.say(`segments: ${segments}, ${rings[0]!.length} points per cell`);
    stage.info(`cellToBoundary(cell, { segments: ${JSON.stringify(segments)} }) at resolution ${res}\n→ ${rings[0]!.length} points for the first cell, ${rings.reduce((s, r) => s + r.length, 0)} for all ${rings.length} cells`);
    map.redraw();
  };

  map.render(() => map.cells(rings, { fill: 'rgba(90,150,230,0.22)', stroke: '#b9d8ff', width: 1.3 }));
  stage.select('resolution', { options: [0, 1, 2].map((v) => ({ value: v, label: `${v}` })), value: res, onChange: (v) => ((res = v), build()) });
  stage.select('segments', { options: CHOICES.map((v) => ({ value: v, label: String(v) })), value: segments, onChange: (v) => ((segments = v), build()) });
  build();
  if (stage.preview) {
    stage.every(1500, (i) => ((segments = CHOICES[i % CHOICES.length]!), build()));
    stage.frame((_t, dt) => map.view([map.center[0] + dt * 10, 25]));
  }
  return stage.dispose;
};

export default mount;
