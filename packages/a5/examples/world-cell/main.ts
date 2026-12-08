// The world cell, 0n: empty boundary, centre [0, 0], parent of the twelve origins
import { cellToBoundary, cellToChildren, cellToLonLat, cellToParent, getRes0Cells, getResolution, isValidCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn the globe. Its children at each resolution fill the whole sphere.' });
  const map = createMap(stage, { center: [10, 25] });

  let res = 1;
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  const show = (): void => {
    const kids = cellToChildren(0n, res); // the world cell's children at any resolution are all the cells there
    rings = kids.map((c) => cellToBoundary(c));
    stage.say(`cellToChildren(0n, ${res}) → ${kids.length} cells`);
    stage.info(
      `isValidCell(0n) → ${isValidCell(0n)}, getResolution(0n) → ${getResolution(0n)}\ncellToBoundary(0n) → ${JSON.stringify(cellToBoundary(0n))}\ncellToLonLat(0n) → ${JSON.stringify(cellToLonLat(0n))}\n` +
        `cellToParent(getRes0Cells()[0]) → ${cellToParent(getRes0Cells()[0]!)}n\n${[0, 1, 2, 3].map((r) => `cellToChildren(0n, ${r}).length = ${cellToChildren(0n, r).length}`).join(', ')}`,
    );
    map.redraw();
  };

  map.render(() => {
    map.ctx.beginPath();
    map.path({ type: 'Sphere' });
    map.ctx.fillStyle = 'rgba(255,200,90,0.12)';
    map.ctx.fill();
    rings.forEach((r, i) => map.cell(r, { fill: `hsla(${(i * 137) % 360},60%,55%,0.3)`, stroke: 'rgba(230,240,255,0.5)', width: 0.7 }));
  });
  stage.slider('resolution', { min: 0, max: 3, step: 1, value: res, onInput: (v) => ((res = v), show()) });
  if (stage.preview) {
    stage.every(1700, (i) => ((res = i % 4), show()));
    stage.frame((_t, dt) => map.view([map.center[0] + dt * 12, 22]));
  }
  show();
  return stage.dispose;
};

export default mount;
