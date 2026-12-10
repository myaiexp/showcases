// Layer elevation range: a colour layer shown only between two heights, via ColorLayer.elevationRange
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, gradient } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The pink layer only paints ground between the two heights' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ name: 'aerial', source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));
  // Only needs an elevation layer on the map to know the height of each pixel.
  const band = new ColorLayer({
    name: 'band',
    elevationRange: { min: 800, max: 1200 },
    opacity: 0.85,
    source: new StaticImageSource({ source: gradient('#ff3d81', '#ffb347'), extent: VALLEY }),
  });
  map.addLayer(band);

  const set = (min: number, max: number): void => {
    band.elevationRange = { min, max };
    instance.notifyChange(map);
    stage.say(`elevationRange: ${Math.round(min)} m to ${Math.round(max)} m`);
  };
  let lo = 800;
  let hi = 1200;
  stage.slider('From (m)', { min: 250, max: 2400, step: 10, value: lo, onInput: (v) => set((lo = v), hi) });
  stage.slider('To (m)', { min: 250, max: 2400, step: 10, value: hi, onInput: (v) => set(lo, (hi = v)) });
  if (ctx.preview) stage.tick(instance, (_dt, t) => { const c = 1000 + 700 * Math.sin(t * 0.5); set(c - 150, c + 150); });
  else set(lo, hi);

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
