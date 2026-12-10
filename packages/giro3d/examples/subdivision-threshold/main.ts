// Subdivision threshold: how large a tile may look on screen before it splits into four
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, at } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A low threshold splits tiles early, so the map is finer and heavier' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 }, showOutline: true, outlineColor: '#ffffff', subdivisionThreshold: 1.5 });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (v: number): void => {
    map.subdivisionThreshold = v;
    instance.notifyChange(map);
    stage.say(`subdivisionThreshold = ${v.toFixed(1)}`);
  };
  set(1.5);
  stage.slider('Threshold', { min: 0.5, max: 6, step: 0.1, value: 1.5, onInput: set });
  if (ctx.preview) stage.every(2200, (i) => set(at([1.5, 4, 0.8, 3], i)));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
