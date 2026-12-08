// The JavaScript quickstart: every cell at a resolution as GeoJSON
import { cellToBoundary, cellToChildren, lonLatToCell, u64ToHex } from 'a5-js';
import type { Feature, FeatureCollection, Polygon } from 'geojson';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

type Cell = Feature<Polygon, { cellIdHex: string }>;
const round = (n: number): number => Math.round(n * 100) / 100;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a cell to see its feature. Drag to turn the globe.' });
  const map = createMap(stage, { center: [10, 25] });

  let res = 2;
  let geojson: FeatureCollection<Polygon, { cellIdHex: string }>;
  let ids: bigint[] = [];
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  let bands: ReturnType<typeof cellToBoundary>[][] = []; // rings grouped by colour
  let pick = -1;
  const build = (): void => {
    // The world cell (0n) has every other cell below it: its children at `res` cover the Earth.
    ids = cellToChildren(0n, res);
    rings = ids.map((id) => cellToBoundary(id));
    const features: Cell[] = ids.map((id, i) => ({
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [rings[i]!] },
      properties: { cellIdHex: u64ToHex(id) },
    }));
    geojson = { type: 'FeatureCollection', features };
    bands = Array.from({ length: 8 }, () => []);
    features.forEach((_f, i) => bands[i % 8]!.push(rings[i]!));
    pick = -1;
    show();
  };
  // The readout shows the first points only: a resolution-0 ring has 321 of them.
  const peek = (f: Cell): string => {
    const ring = f.geometry.coordinates[0]!;
    const head = ring.slice(0, 2).map(([x, y]) => [round(x!), round(y!)]);
    return JSON.stringify({ ...f, geometry: { type: 'Polygon', coordinates: [[...head, `… ${ring.length - 2} more`]] } });
  };
  const show = (): void => {
    const f = geojson.features[Math.max(pick, 0)]!;
    stage.say(`${geojson.features.length} features at resolution ${res}`);
    stage.info(
      `cellToChildren(0n, ${res}) → ${ids.length} cells\n{ "type": "FeatureCollection", "features": [${geojson.features.length}] }\n` +
        `${pick < 0 ? 'features[0]' : `features[${pick}]`} = ${peek(f)}`,
    );
    map.redraw();
  };

  map.render(() => {
    bands.forEach((rings, b) => map.cells(rings, { fill: `hsla(${200 + b * 18},55%,${46 + (b % 2) * 8}%,0.5)`, stroke: 'rgba(230,240,255,0.5)', width: 0.7 }));
    if (pick >= 0) map.cell(rings[pick]!, { fill: 'rgba(255,200,90,0.7)', stroke: '#fff', width: 1.5 });
  });

  stage.select('resolution', { options: [0, 1, 2, 3].map((v) => ({ value: v, label: `${v}` })), value: res, onChange: (v) => ((res = v), build()) });
  map.onClick((at) => {
    pick = ids.indexOf(lonLatToCell(at, res));
    show();
  });
  build();
  if (stage.preview) {
    stage.every(2400, (i) => ((res = i % 4), build()));
    stage.frame((_t, dt) => map.view([map.center[0] + dt * 12, 22]));
  }
  return stage.dispose;
};

export default mount;
