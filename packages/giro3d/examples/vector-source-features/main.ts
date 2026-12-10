// Vector source with features: OpenLayers geometries and styles painted onto the map by a ColorLayer
import Feature from 'ol/Feature.js';
import LineString from 'ol/geom/LineString.js';
import Point from 'ol/geom/Point.js';
import Polygon from 'ol/geom/Polygon.js';
import { Circle as CircleStyle, Fill, Stroke, Style } from 'ol/style.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import VectorSource from '@giro3d/giro3d/sources/VectorSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Features in map coordinates (metres), each with its own OpenLayers style' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // Coordinates are in the instance CRS, so no dataProjection is needed.
  const lake = new Feature(new Polygon([[[-1800, -4800], [1800, -5200], [2600, -3200], [-200, -2400], [-2200, -3400], [-1800, -4800]]]));
  lake.setStyle(new Style({ fill: new Fill({ color: 'rgba(60, 170, 255, 0.55)' }), stroke: new Stroke({ color: '#bfe6ff', width: 4 }) }));
  const trail = new Feature(new LineString([[-4500, 3800], [-2500, 2000], [-500, 2600], [1800, 600], [3800, 1200]]));
  trail.setStyle(new Style({ stroke: new Stroke({ color: '#ff3d81', width: 6, lineDash: [18, 12] }) }));
  const peaks = [[-3200, 900], [1200, 3600], [3600, -800]].map(([x, y]) => {
    const f = new Feature(new Point([x!, y!]));
    f.setStyle(new Style({ image: new CircleStyle({ radius: 14, fill: new Fill({ color: '#ffd23a' }), stroke: new Stroke({ color: '#222', width: 3 }) }) }));
    return f;
  });

  const source = new VectorSource({ data: [lake, trail, ...peaks] });
  map.addLayer(new ColorLayer({ name: 'features', source }));

  stage.say('VectorSource({ data: [Feature, ...] }) painted on a ColorLayer');
  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
