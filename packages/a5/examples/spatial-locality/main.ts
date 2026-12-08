// Nearby cells share long ID prefixes: cells coloured by shared prefix
import { cellEdgeLengthAvg, cellToBoundary, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, ll } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';
import { createGlide } from './glide.ts';

type Ring = ReturnType<typeof cellToBoundary>;
const bits = (v: bigint): string => BigInt.asUintN(64, v).toString(2).padStart(64, '0');
/** Leading bits two IDs have in common: 64 minus the length of their XOR. */
const prefix = (a: bigint, b: bigint): number => 64 - (a ^ b).toString(2).replace(/^0$/, '').length;
const RADII = [1, 1.6, 2.4, 3.6, 5.5, 8, 12, 18]; // in cell edge lengths

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Green cells share most of the centre cell\'s ID prefix; red ones share little.' });
  const map = createMap(stage, { center: city('Paris'), drag: false });
  const glide = createGlide(ll(2.35, 48.85));

  let res = 9;
  let focus = 0n;
  let hits: { ring: Ring; id: bigint; shared: number }[] = [];
  const refresh = (at = glide.at): void => {
    const edge = cellEdgeLengthAvg(res) / 1000;
    focus = lonLatToCell(at, res);
    const found = new Map<bigint, number>();
    for (const r of RADII) {
      for (let a = 0; a < 12; a++) {
        const th = (a / 12) * 2 * Math.PI;
        const p = ll(at[0] + (r * edge * Math.sin(th)) / (111.32 * Math.cos((at[1] * Math.PI) / 180)), at[1] + (r * edge * Math.cos(th)) / 111.32);
        const id = lonLatToCell(p, res);
        if (!found.has(id)) found.set(id, prefix(focus, id));
      }
    }
    hits = [...found].map(([id, shared]) => ({ ring: cellToBoundary(id), id, shared }));
    const ranked = [...hits].sort((a, b) => b.shared - a.shared);
    const pick = [ranked[1], ranked[Math.floor(ranked.length / 2)], ranked[ranked.length - 1]].filter((h) => h);
    const line = (id: bigint, n: number): string => `${bits(id).slice(0, n)}|${bits(id).slice(n)}`;
    stage.say(`${hits.length} cells nearby, sharing ${ranked[ranked.length - 1]!.shared} to ${ranked[0]!.shared} leading bits with the centre cell`);
    stage.info(`centre ${bits(focus)}\n${pick.map((h) => `${String(h!.shared).padStart(2)} bits ${line(h!.id, h!.shared)}`).join('\n')}`);
    map.redraw();
  };

  map.render(() => {
    const total = 2 * res + 6; // quintant, curve and tag: the bits that carry information
    for (const h of hits) {
      const t = Math.max(0, Math.min(1, (h.shared - 6) / (total - 6)));
      map.cell(h.ring, { fill: `hsla(${t * 125},75%,52%,0.6)`, stroke: 'rgba(10,15,25,0.6)', width: 0.5 });
    }
    map.cell(cellToBoundary(focus), { stroke: '#fff', width: 2 });
    map.dot(glide.at, 3, '#fff', '#0b1220');
  });
  stage.slider('resolution', { min: 6, max: 14, step: 1, value: res, onInput: (v) => ((res = v), refresh()) });
  let last = 0n;
  stage.frame((_t, dt) => {
    const edge = cellEdgeLengthAvg(res) / 1000;
    const at = glide.step(dt, edge * 0.8);
    map.view(at, edge * (stage.preview ? 50 : 44));
    if (lonLatToCell(at, res) !== last) ((last = lonLatToCell(at, res)), refresh(at));
    else map.redraw();
  });
  refresh();
  return stage.dispose;
};

export default mount;
