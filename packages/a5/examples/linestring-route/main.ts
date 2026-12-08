// lineStringToCells over several waypoints: one great-circle leg per pair
import { cellToBoundary, lineStringToCells } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city, type City } from '../../shared/world.ts';

const TOUR: City[] = ['Paris', 'Lyon', 'Nice', 'Rome', 'Istanbul'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the map to add a waypoint to the route.' });
  const map = createMap(stage, { center: [4.8, 46.5], km: 900 });

  // Cards span up to Paris–Istanbul in 280 px, where resolution-8 cells would be specks.
  let res = stage.preview ? 6 : 8;
  let route: LonLat[] = (['Paris', 'Lyon', 'Nice'] as City[]).map(city);
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  const build = (refit = true): void => {
    const cells = route.length > 1 ? lineStringToCells(route, res) : [];
    rings = cells.map((c) => cellToBoundary(c));
    if (refit) map.fit(route, 1.6);
    stage.say(`${route.length} waypoints, ${cells.length} cells at resolution ${res}`);
    stage.info(`lineStringToCells([${route.map((p) => `[${p[0].toFixed(2)}, ${p[1].toFixed(2)}]`).join(', ')}], ${res})\n→ ${cells.length} cells`);
    map.redraw();
  };

  map.render(() => {
    map.cells(rings, { fill: 'rgba(80,160,235,0.4)', stroke: 'rgba(190,225,255,0.7)', width: 0.7 });
    map.line(route, { stroke: '#ffd27a', width: 2 });
    route.forEach((p, i) => (map.dot(p, 5, '#fff', '#0b1220'), map.label(p, String(i + 1), { dx: 8, dy: -8, size: 12 })));
  });
  stage.slider('resolution', { min: 5, max: 10, step: 1, value: res, onInput: (v) => ((res = v), build()) });
  stage.button('Undo', { onClick: () => ((route = route.slice(0, -1)), build()) });
  stage.button('Reset', { onClick: () => ((route = [city('Paris'), city('Lyon'), city('Nice')]), build()) });
  map.onClick((at) => ((route = [...route, at]), build()));
  build();
  // Cards: the route is extended one city at a time, then starts over.
  if (stage.preview) {
    stage.every(1400, (i) => {
      const n = 3 + (i % 5);
      route = TOUR.slice(0, Math.min(n, TOUR.length)).map(city);
      build();
    });
  }
  return stage.dispose;
};

export default mount;
