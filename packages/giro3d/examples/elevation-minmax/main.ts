// Elevation min and max: the layer's minmax, the map's totals and the range of the tiles on screen
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { LAKE_LEVEL, PEAK } from '../../shared/terrain.ts';
import { VALLEY, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Zoom into the high ground: the visible range narrows while the whole-map range stays put' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  // Giving the layer its min and max saves it from sampling the source to find them.
  const terrain = new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4, minmax: { min: LAKE_LEVEL, max: PEAK } });
  map.addLayer(terrain);
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  stage.every(500, () => {
    const all = map.getElevationMinMax();
    const seen = map.getElevationMinMaxForVisibleTiles();
    const f = (n: number): string => Math.round(n).toString();
    stage.say(
      `layer.minmax ${f(terrain.minmax.min)}..${f(terrain.minmax.max)} m | getElevationMinMax ${f(all.min)}..${f(all.max)} m | visible tiles ${seen ? f(seen.min) + '..' + f(seen.max) : 'none'} m`,
    );
  });

  stage.orbit(instance, { position: [3500, -2500, 2600], target: [3000, 3500, 1200], spin: 0.5 });
  return stage.dispose;
};

export default mount;
