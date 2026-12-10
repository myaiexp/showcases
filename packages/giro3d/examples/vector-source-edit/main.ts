// Editing a vector source: addFeature, removeFeature and clear repaint just the touched region
import Feature from 'ol/Feature.js';
import Point from 'ol/geom/Point.js';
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
  const stage = createStage(el, ctx, { hint: 'Add scatters a new marker, Remove takes the oldest away, Clear empties the source' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const marker = new Style({ image: new CircleStyle({ radius: 16, fill: new Fill({ color: '#ff3d81' }), stroke: new Stroke({ color: '#fff', width: 4 }) }) });
  const source = new VectorSource({ data: [], style: marker });
  map.addLayer(new ColorLayer({ name: 'markers', source }));

  let n = 0;
  const add = (): void => {
    // A fixed pseudo-random walk over the valley.
    const x = ((n * 2654435761) % 10000) - 5000;
    const y = ((n * 40503 * 7919) % 10000) - 5000;
    n++;
    source.addFeature(new Feature(new Point([x, y])));
    stage.say(`VectorSource: ${source.featureCount} features`);
  };
  const removeOldest = (): void => {
    const first = source.getFeatures()[0];
    if (first) source.removeFeature(first);
    source.update();
    stage.say(`VectorSource: ${source.featureCount} features`);
  };
  stage.button('Add', add);
  stage.button('Remove oldest', removeOldest);
  stage.button('Clear', () => { source.clear(); stage.say('VectorSource.clear(): 0 features'); });
  stage.after(600, add);
  stage.every(500, (i) => (source.featureCount >= 24 ? source.clear() : i % 7 === 6 ? removeOldest() : add()));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
