// Source contains function: containsFn tells a source which extents are worth asking it about
import { Color } from 'three';
import DebugSource from '@giro3d/giro3d/sources/DebugSource.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, at } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The source covers the whole valley but only answers for extents touching the disc' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 }, showOutline: true, outlineColor: '#ffffff' });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));

  let radius = 2500;
  let layer: ColorLayer | null = null;
  const apply = (r: number): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    layer = new ColorLayer({
      source: new DebugSource({
        extent: VALLEY,
        opacity: 0.6,
        color: new Color('#3dd6a0'),
        // Called with each candidate extent: keep it if its nearest point lies inside the disc.
        containsFn: (extent) => {
          const dx = Math.max(extent.west, Math.min(0, extent.east));
          const dy = Math.max(extent.south, Math.min(0, extent.north));
          return Math.hypot(dx, dy) < r;
        },
      }),
    });
    map.addLayer(layer);
    stage.say(`containsFn: extents within ${r} m of the centre`);
  };
  apply(radius);
  stage.slider('Radius (m)', { min: 500, max: 6000, step: 250, value: radius, onInput: (v) => apply((radius = v)) });
  if (ctx.preview) stage.every(2200, (i) => apply(at([1500, 3500, 900, 5000], i)));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
