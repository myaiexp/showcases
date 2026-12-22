// compact: four siblings stored as their parent; uncompact brings them back
import { cellToBoundary, cellToChildren, cellToLonLat, compact, count, coveringResolution, u64ToHex, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The button flips between the four children and the compacted covering.' });

  // The docs' example: a resolution 2 cell and its four children at resolution 3.
  const parent = 0x6a80000000000000n;
  const map = createMap(stage, { center: cellToLonLat(parent), km: stage.preview ? 3600 : 3200 });
  const children = cellToChildren(parent);
  const compacted = compact(children); // [parent, compaction marker]: the four children are stored as one
  const childRings = children.map((c) => cellToBoundary(c));
  const parentRing = cellToBoundary(parent);

  let packed = false;
  const hex = (ids: Iterable<bigint>): string => Array.from(ids, (v) => `0x${u64ToHex(v)}`).join(', ');

  const show = (): void => {
    stage.say(
      packed
        ? `compact → stored as the parent + marker: ${compacted.length} values, count ${count(compacted)}n, coveringResolution ${coveringResolution(compacted)}`
        : `${children.length} children at resolution 3: the cells themselves`,
    );
    stage.info(
      `parent = 0x${u64ToHex(parent)}\ncompact(cellToChildren(parent)) → [${hex(compacted)}]\ncount(compacted) = ${count(compacted)}n   coveringResolution(compacted) = ${coveringResolution(compacted)}\n` +
        `uncompact(compacted) → [${hex(uncompact(compacted))}]`,
    );
    map.redraw();
  };

  map.render(() => {
    if (packed) map.cell(parentRing, { fill: 'rgba(255,190,80,0.55)', stroke: '#ffd37a', width: 2.5 });
    childRings.forEach((r, i) => map.cell(r, packed ? { stroke: 'rgba(255,255,255,0.35)', width: 1, dash: [4, 4] } : { fill: `hsla(${190 + i * 40}, 75%, 58%, 0.7)`, stroke: '#fff', width: 1.4 }));
  });

  let auto = true;
  stage.button('Compact / expand', { onClick: () => {
    auto = false;
    packed = !packed;
    show();
  } });
  stage.every(1700, () => {
    if (!auto) return;
    packed = !packed;
    show();
  });
  show();
  return stage.dispose;
};

export default mount;
