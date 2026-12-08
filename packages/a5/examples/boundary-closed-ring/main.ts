// cellToBoundary's closedRing option: repeat the first point at the end, or not
import { cellToBoundary, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Toggle closedRing and watch the last edge.' });
  const map = createMap(stage, { center: city('Paris'), km: 320, drag: false });

  const cell = lonLatToCell(city('Paris'), 6);
  const closedRing = cellToBoundary(cell); // closedRing defaults to true
  const openRing = cellToBoundary(cell, { closedRing: false });
  let closed = true;
  const fmt = (p: readonly number[]): string => `[${p[0]!.toFixed(3)}, ${p[1]!.toFixed(3)}]`;

  const show = (): void => {
    const ring = closed ? closedRing : openRing;
    stage.say(closed ? `closedRing: true, ${ring.length} points, the last repeats the first` : `closedRing: false, ${ring.length} points, no repeat`);
    stage.info(
      [true, false]
        .map((c) => {
          const r = c ? closedRing : openRing;
          return `${c === closed ? '▶' : ' '} cellToBoundary(cell, { closedRing: ${c} }) → ${r.length} points\n    first ${fmt(r[0]!)}  last ${fmt(r[r.length - 1]!)}`;
        })
        .join('\n'),
    );
    map.redraw();
  };

  map.render(() => {
    const ring = closed ? closedRing : openRing;
    map.cell(closedRing, { fill: 'rgba(90,150,230,0.18)' });
    // A polyline through the points as returned: an open ring leaves the last edge undrawn.
    map.line(ring, { stroke: '#9cc8ff', width: 2.5 });
    ring.forEach((p, i) => map.dot(p, i === 0 ? 6 : i === ring.length - 1 ? 3.5 : 4, i === 0 ? '#7bd88f' : i === ring.length - 1 ? '#ff6b8a' : '#ffd27a', '#0b1220'));
  });
  stage.toggle('closedRing', { checked: closed, onChange: (v) => ((closed = v), show()) });
  if (stage.preview) stage.every(1800, (i) => ((closed = i % 2 === 0), show()));
  show();
  return stage.dispose;
};

export default mount;
