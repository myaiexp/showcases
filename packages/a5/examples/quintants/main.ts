// Every resolution-1 cell (quintant), coloured by the origin it belongs to
import { cellToBoundary, cellToChildren, cellToLonLat, getRes0Cells, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a cell to read its quintant. Drag to turn the globe.' });
  const map = createMap(stage, { center: [10, 25] });

  const quintants = getRes0Cells().flatMap((cell) => cellToChildren(cell, 1));
  // Bits 63-58 of the ID hold the quintant, 5 x origin + segment (see Index Encoding).
  const quintantOf = (id: bigint): number => Number(id >> 58n);
  const rings = quintants.map((c) => cellToBoundary(c));
  const centres = quintants.map((c) => cellToLonLat(c));
  let pick = -1;
  const show = (): void => {
    if (pick < 0) {
      stage.say(`${quintants.length} quintants, 5 per origin`);
      stage.info(`getRes0Cells().flatMap((c) => cellToChildren(c, 1)) → ${quintants.length} cells`);
    } else {
      const q = quintantOf(quintants[pick]!);
      stage.say(`quintant ${q}: origin ${Math.floor(q / 5)}, segment ${q % 5}`);
      stage.info(`0x${quintants[pick]!.toString(16)} >> 58n = ${q} = 5 × ${Math.floor(q / 5)} + ${q % 5}`);
    }
    map.redraw();
  };

  map.render(() => {
    rings.forEach((r, i) => {
      const origin = Math.floor(quintantOf(quintants[i]!) / 5);
      map.cell(r, { fill: `hsla(${origin * 30},70%,${i === pick ? 70 : 52}%,${i === pick ? 0.85 : 0.5})`, stroke: 'rgba(10,15,25,0.8)', width: i === pick ? 2 : 1 });
    });
    centres.forEach((c, i) => map.label(c, String(quintantOf(quintants[i]!)), { align: 'center', size: stage.preview ? 9 : 11 }));
  });
  map.onClick((at) => {
    pick = quintants.indexOf(lonLatToCell(at, 1));
    show();
  });
  stage.frame((_t, dt) => map.view([map.center[0] + dt * 9, 20]));
  show();
  return stage.dispose;
};

export default mount;
