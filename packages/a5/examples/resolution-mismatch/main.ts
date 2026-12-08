// contains and union throw on mismatched resolutions; the fix
import { cellToBoundary, contains, coveringResolution, lonLatToCell, polygonToCells, uncompact, union } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { countryPolygons, ll } from '../../shared/world.ts';

/** Runs `fn` and returns its result, or the message it threw. */
const attempt = (fn: () => unknown): { ok: boolean; text: string } => {
  try {
    return { ok: true, text: String(fn()) };
  } catch (err) {
    return { ok: false, text: (err as Error).message };
  }
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The covering is at resolution 8. Set the other side to 8 as well and the errors go away.' });
  const map = createMap(stage, { center: ll(8.2, 46.8), km: stage.preview ? 420 : 380 });

  const switzerland = (res: number): BigUint64Array => countryPolygons('Switzerland').map((p) => polygonToCells(p, res)).reduce((a, b) => union(a, b));
  const covering = switzerland(8);
  const rings = Array.from(uncompact(covering), (c) => cellToBoundary(c));
  const point = ll(8.2, 46.9);

  let other = 10;
  let probe: LonLat[] = [];
  const update = (): void => {
    const cell = lonLatToCell(point, other); // a cell at the wrong resolution, unless other is 8
    probe = cellToBoundary(cell);
    const a = attempt(() => contains(covering, cell));
    const b = attempt(() => union(covering, switzerland(other)));
    const fixed = lonLatToCell(point, coveringResolution(covering)); // index at the covering's own resolution
    const c = attempt(() => contains(covering, fixed));
    stage.say(a.ok ? `resolution ${other} matches: contains → ${a.text}` : `contains throws: ${a.text}`);
    stage.info(
      `contains(covering, lonLatToCell(point, ${other}))\n  ${a.ok ? '→ ' : 'throws: '}${a.text}\nunion(covering, polygonToCells(…, ${other}))\n  ${b.ok ? '→ ok' : 'throws: '}${b.ok ? '' : b.text}\n` +
        `the fix: lonLatToCell(point, coveringResolution(covering) = ${coveringResolution(covering)})\ncontains(covering, fixedCell) → ${c.text}`,
    );
    map.redraw();
  };

  map.render(() => {
    map.cells(rings, { fill: 'rgba(80,150,255,0.45)', stroke: 'rgba(10,15,25,0.4)', width: 0.4 });
    const bad = attempt(() => contains(covering, lonLatToCell(point, other))).ok === false;
    map.cell(probe, { fill: bad ? 'rgba(255,90,80,0.7)' : 'rgba(110,210,150,0.8)', stroke: '#fff', width: 1.5 });
    map.dot(point, 3, '#fff');
  });

  stage.slider('Point cell resolution', { min: 5, max: 10, step: 1, value: other, onInput: (v) => ((other = v), update()) });
  update();
  if (stage.preview) stage.every(1100, (i) => ((other = [10, 9, 8, 7, 6, 8][i % 6]!), update()));
  return stage.dispose;
};

export default mount;
