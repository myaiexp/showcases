// Reprojecting an extent: Extent.as turns longitude and latitude bounds into map metres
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
  const stage = createStage(el, ctx, { hint: 'The map is defined in degrees and converted: the same area as a rectangle of metres' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CoordinateSystem.epsg3857, backgroundColor: '#9fb8cc' }));

  // Bounds in degrees (EPSG:4326), as a user would type them...
  const degrees = new Extent(CoordinateSystem.epsg4326, 6.9, 7.01, 45.86, 45.94);
  // ...and the same area in the instance's coordinate system.
  const extent = degrees.as(CoordinateSystem.epsg3857);
  const c = extent.centerAsVector2();

  const map = new Map({ extent, lighting: { enabled: true, hillshadeZenith: 45 }, graticule: { enabled: true, xStep: 2000, yStep: 2000, thickness: 30, color: '#ffffff', opacity: 0.6, xOffset: extent.west, yOffset: extent.south } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(extent, (x, y) => heightAt((x - c.x) * 0.6, (y - c.y) * 0.6)), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent }) }));

  const w = Math.round(extent.dimensions().x);
  const h = Math.round(extent.dimensions().y);
  stage.say(`4326 extent 6.90..7.01, 45.86..45.94 -> .as(epsg3857): ${w} × ${h} m`);
  stage.orbit(instance, { position: [c.x - 800, c.y - 7500, 7500], target: [c.x, c.y, 300], spin: 0.4 });
  return stage.dispose;
};

export default mount;
