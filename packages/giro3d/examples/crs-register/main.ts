// Registering a CRS: CoordinateSystem.register adds a projected system the Instance and Extent can use
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { HeightFunctionSource, heightAt } from '../../shared/terrain.ts';
import { aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A European equal-area projection, registered from a PROJ definition string' });
  // Registering is idempotent: asking again for the same id returns the one already there.
  const laea = CoordinateSystem.register(
    'EPSG:3035',
    '+proj=laea +lat_0=52 +lon_0=10 +x_0=4321000 +y_0=3210000 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
  );
  const instance = stage.own(new Instance({ target: stage.root, crs: laea, backgroundColor: '#9fb8cc' }));

  // A 12 km square somewhere in the Alps, in LAEA metres.
  const cx = 4030000;
  const cy = 2540000;
  const extent = new Extent(laea, cx - 6000, cx + 6000, cy - 6000, cy + 6000);
  const map = new Map({ extent, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(extent, (x, y) => heightAt(x - cx, y - cy)), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent }) }));

  stage.say(`CoordinateSystem.register('EPSG:3035') -> ${laea.name}, unit: metres`);
  stage.orbit(instance, { position: [cx - 1000, cy - 9000, 11000], target: [cx, cy, 500], spin: 0.4 });
  return stage.dispose;
};

export default mount;
