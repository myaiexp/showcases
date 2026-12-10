// Interpretation scale: an 8-bit grey picture read as heights with Interpretation.ScaleToMinMax
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Interpretation from '@giro3d/giro3d/core/layer/Interpretation.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, LAKE_LEVEL, PEAK } from '../../shared/terrain.ts';
import { at, VALLEY, VIEW, aerial, heightCanvas } from '../../shared/a-valley.ts';

const RANGES = [
  { value: PEAK, label: `black = ${LAKE_LEVEL} m, white = ${PEAK} m (true)` },
  { value: 1200, label: `white = 1200 m (flatter)` },
  { value: 4800, label: `white = 4800 m (twice as tall)` },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The terrain below is a grey picture; the interpretation decides what grey means' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  let layer: ElevationLayer | null = null;
  const apply = (max: number, label: string): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    layer = new ElevationLayer({
      // Pixel 0 maps to the min, pixel 255 to the max.
      interpretation: Interpretation.ScaleToMinMax(LAKE_LEVEL, max),
      minmax: { min: LAKE_LEVEL, max },
      source: new StaticImageSource({ source: heightCanvas(ctx.preview ? 192 : 256), extent: VALLEY }),
    });
    map.addLayer(layer);
    stage.say(`ScaleToMinMax(${LAKE_LEVEL}, ${max}): ${label}`);
  };
  apply(PEAK, RANGES[0]!.label);
  stage.select('Interpretation', { options: RANGES, value: PEAK, onChange: (m) => apply(m, RANGES.find((r) => r.value === m)!.label) });
  if (ctx.preview) stage.every(2400, (i) => apply(at(RANGES, i).value, at(RANGES, i).label));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
