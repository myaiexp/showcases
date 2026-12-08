// getResolution: the cells of a compacted covering come in several resolutions
import { cellToBoundary, cellToLonLat, getResolution, isCompactionMarker, polygonToCells } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, lls } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

type Ring = ReturnType<typeof cellToBoundary>;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Compaction swaps four children for their parent wherever it can. Mixed cells overlap a little, as the docs warn.' });
  const map = createMap(stage, { center: [2.5, 48.75], km: stage.preview ? 340 : 250, drag: false });
  const box = lls([[1.5, 48], [3.5, 48], [3.5, 49.5], [1.5, 49.5]]);

  let target = 11;
  let byRes = new Map<number, Ring[]>();
  let labels: { at: [number, number]; text: string }[] = [];
  const build = (): void => {
    const covering = polygonToCells(box, target); // compacted: cells of mixed resolution, then a marker
    const cells = [...covering].filter((c) => !isCompactionMarker(c));
    byRes = new Map();
    labels = [];
    for (const c of cells) {
      const r = getResolution(c);
      byRes.set(r, [...(byRes.get(r) ?? []), cellToBoundary(c)]);
      labels.push({ at: cellToLonLat(c), text: String(r) });
    }
    const tally = [...byRes].sort((a, b) => a[0] - b[0]).map(([r, v]) => `res ${r}: ${v.length}`).join(', ');
    stage.say(`${cells.length} cells in ${byRes.size} resolutions`);
    stage.info(`polygonToCells(box, ${target}) → ${cells.length} cells plus a compaction marker\ngetResolution(cell): ${tally}`);
    map.redraw();
  };

  map.render(() => {
    for (const r of [...byRes.keys()].sort((a, b) => a - b)) {
      map.cells(byRes.get(r)!, { fill: `hsla(${(r - 6) * 48},75%,55%,0.5)`, stroke: 'rgba(10,15,25,0.7)', width: 0.7 });
    }
    if (labels.length <= (stage.preview ? 50 : 160)) for (const l of labels) map.label(l.at, l.text, { align: 'center', size: stage.preview ? 8 : 10 });
  });
  stage.slider('resolution', { min: 9, max: 12, step: 1, value: target, onInput: (v) => ((target = v), build()) });
  if (stage.preview) stage.every(2200, (i) => ((target = 9 + (i % 4)), build()));
  build();
  return stage.dispose;
};

export default mount;
