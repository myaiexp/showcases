// getRes0Cells: the 12 faces of the dodecahedron, labelled on a turning globe
import { cellToBoundary, cellToLonLat, getRes0Cells, lonLatToCell, u64ToHex } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a face to read its ID. Drag to turn the globe.' });
  const map = createMap(stage, { center: [10, 25] });

  const origins = getRes0Cells();
  const rings = origins.map((c) => cellToBoundary(c));
  const centres = origins.map((c) => cellToLonLat(c));
  let pick = -1;
  const show = (): void => {
    if (pick < 0) {
      stage.say('12 pentagons cover the whole Earth');
      stage.info(`getRes0Cells() → ${origins.length} cells`);
    } else {
      const c = centres[pick]!;
      stage.say(`origin ${pick}: 0x${u64ToHex(origins[pick]!)}`);
      stage.info(`getRes0Cells()[${pick}] → 0x${u64ToHex(origins[pick]!)}\ncellToLonLat → [${c[0].toFixed(2)}, ${c[1].toFixed(2)}]`);
    }
    map.redraw();
  };

  map.render(() => {
    rings.forEach((r, i) => map.cell(r, { fill: `hsla(${i * 30},70%,55%,${i === pick ? 0.75 : 0.4})`, stroke: 'rgba(255,255,255,0.8)', width: i === pick ? 2.5 : 1.2 }));
    centres.forEach((c, i) => map.label(c, String(i), { align: 'center', size: stage.preview ? 13 : 17 }));
  });
  map.onClick((at) => {
    pick = origins.indexOf(lonLatToCell(at, 0));
    show();
  });
  stage.frame((_t, dt) => map.view([map.center[0] + dt * 9, 20]));
  show();
  return stage.dispose;
};

export default mount;
