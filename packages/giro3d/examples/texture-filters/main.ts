// Texture filters: minFilter and magFilter on a layer, shown on a deliberately tiny picture
import { LinearFilter, NearestFilter } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { at, VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

/** The aerial picture squeezed to 24 × 24 pixels. */
function tiny(from: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 24;
  const g = canvas.getContext('2d')!;
  g.imageSmoothingEnabled = true;
  g.drawImage(from, 0, 0, 24, 24);
  return canvas;
}

const FILTERS = [
  { value: NearestFilter, label: 'NearestFilter' },
  { value: LinearFilter, label: 'LinearFilter' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Nearest keeps the square pixels, Linear blends them' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));

  let layer: ColorLayer | null = null;
  const apply = (filter: typeof NearestFilter | typeof LinearFilter, label: string): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    layer = new ColorLayer({
      minFilter: filter,
      magFilter: filter,
      source: new StaticImageSource({ source: tiny(aerial(true)), extent: VALLEY }),
    });
    map.addLayer(layer);
    stage.say(`minFilter = magFilter = ${label}`);
  };
  apply(NearestFilter, 'NearestFilter');
  stage.select('Filter', { options: FILTERS, value: NearestFilter, onChange: (f) => apply(f, f === NearestFilter ? 'NearestFilter' : 'LinearFilter') });
  if (ctx.preview) stage.every(2200, (i) => apply(at(FILTERS, i).value, at(FILTERS, i).label));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
