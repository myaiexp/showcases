// lineStringToCells: every cell a line between two points passes through
import { cellToBoundary, lineStringToCells } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Finer resolutions follow the line more closely, with more cells.' });
  const map = createMap(stage, { center: [1.1, 50.2], km: 520, drag: false });
  const segment = [city('Paris'), city('London')];

  let res = 8;
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  const build = (): void => {
    // Already uncompacted, one cell per place the line touches, not sorted.
    const cells = lineStringToCells(segment, res);
    rings = cells.map((c) => cellToBoundary(c));
    stage.say(`resolution ${res}: ${cells.length} cells`);
    stage.info(`lineStringToCells([paris, london], ${res}) → ${cells.length} cells`);
    map.redraw();
  };

  map.render(() => {
    map.cells(rings, { fill: 'rgba(80,160,235,0.4)', stroke: 'rgba(190,225,255,0.8)', width: 0.8 });
    map.line(segment, { stroke: '#ffd27a', width: 2 });
    segment.forEach((p, i) => (map.dot(p, 4, '#fff', '#0b1220'), map.label(p, i ? 'London' : 'Paris', { dx: 7, dy: -7, size: 12 })));
  });
  stage.slider('resolution', { min: 4, max: 11, step: 1, value: res, onInput: (v) => ((res = v), build()) });
  if (stage.preview) stage.every(1400, (i) => ((res = [5, 6, 7, 8, 9, 10, 9, 8, 7, 6][i % 10]!), build()));
  build();
  return stage.dispose;
};

export default mount;
