// coveringResolution: a compacted block is a parent plus a marker holding r
import { cellToBoundary, cellToChildren, cellToLonLat, compact, count, coveringResolution, u64ToHex, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'However deep r goes, the compacted array stays two values: the parent and the marker.' });
  const parent = 0x6a80000000000000n; // resolution 2, as in the docs
  const map = createMap(stage, { center: cellToLonLat(parent), km: stage.preview ? 3600 : 3200 });
  const parentRing = cellToBoundary(parent);

  let r = 4;
  let rings: LonLat[][] = [];

  const update = (): void => {
    const compacted = compact(cellToChildren(parent, r));
    rings = Array.from(uncompact(compacted), (c) => cellToBoundary(c, { segments: 1 }));
    stage.say(`r = ${r}: ${count(compacted)} cells stored as ${compacted.length} values, coveringResolution ${coveringResolution(compacted)}`);
    stage.info(
      `compact(cellToChildren(0x${u64ToHex(parent)}, ${r}))\n→ [${Array.from(compacted, (v) => `0x${u64ToHex(v)}`).join(', ')}]\n` +
        `count = ${count(compacted)}n   coveringResolution = ${coveringResolution(compacted)}\nthe marker 0xf0${r.toString(16).padStart(2, '0')}000000000040 holds r in its second byte`,
    );
    map.redraw();
  };

  map.render(() => {
    map.cells(rings, { fill: `hsla(${140 + r * 22}, 70%, 55%, 0.55)`, stroke: 'rgba(10,15,25,0.5)', width: 0.4 });
    map.cell(parentRing, { stroke: '#ffd37a', width: 2.5 });
  });

  stage.slider('r (children resolution)', { min: 3, max: 8, step: 1, value: r, onInput: (v) => ((r = v), update()) });
  update();
  if (stage.preview) stage.every(1000, (i) => ((r = 3 + (i % 5)), update()));
  return stage.dispose;
};

export default mount;
