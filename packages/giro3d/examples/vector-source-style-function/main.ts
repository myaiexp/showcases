// Vector style function: one style callback colours every feature from its properties
import Feature from 'ol/Feature.js';
import Polygon from 'ol/geom/Polygon.js';
import type { FeatureLike } from 'ol/Feature.js';
import { Fill, Stroke, Style, Text } from 'ol/style.js';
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
  const stage = createStage(el, ctx, { hint: 'The style function reads each parcel\'s "crop" property; pick which property decides the colour' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // A 6 × 6 grid of parcels with a crop and a size as properties.
  const crops = ['wheat', 'maize', 'vines', 'meadow'];
  const features: Feature[] = [];
  for (let j = 0; j < 6; j++) {
    for (let i = 0; i < 6; i++) {
      const x = -4800 + i * 1500;
      const y = -4800 + j * 1500;
      const f = new Feature(new Polygon([[[x, y], [x + 1300, y], [x + 1300, y + 1300], [x, y + 1300], [x, y]]]));
      f.set('crop', crops[(i * 2 + j * 3) % 4]);
      f.set('area', 1 + ((i * 7 + j * 5) % 6));
      features.push(f);
    }
  }
  const COLORS: Record<string, string> = { wheat: '#e8c14a', maize: '#7fcf5a', vines: '#b04a9c', meadow: '#4aa88a' };
  let by: 'crop' | 'area' = 'crop';
  const style = (feature: FeatureLike): Style => {
    const crop = String(feature.get('crop'));
    const area = Number(feature.get('area'));
    const color = by === 'crop' ? COLORS[crop] ?? '#fff' : `hsl(${area * 45}, 70%, 55%)`;
    return new Style({ fill: new Fill({ color }), stroke: new Stroke({ color: '#fff', width: 3 }), text: new Text({ text: by === 'crop' ? crop : String(area), font: 'bold 40px sans-serif', fill: new Fill({ color: '#222' }) }) });
  };
  const source = new VectorSource({ data: features, style });
  map.addLayer(new ColorLayer({ name: 'parcels', opacity: 0.8, source }));

  const set = (value: 'crop' | 'area'): void => {
    by = value;
    // setStyle re-renders the source with the (here unchanged) function.
    source.setStyle(style);
    stage.say(`style function colours by feature.get('${value}')`);
  };
  set('crop');
  stage.select('Colour by', { options: [{ value: 'crop' as const, label: 'crop' }, { value: 'area' as const, label: 'area' }], value: 'crop', onChange: set });
  if (ctx.preview) stage.every(2200, (i) => set(i % 2 === 0 ? 'crop' : 'area'));

  stage.orbit(instance, { ...VIEW.top, spin: 0.3 });
  return stage.dispose;
};

export default mount;
