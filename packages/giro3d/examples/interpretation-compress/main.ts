// Interpretation compress: float heights squeezed into grey with Interpretation.CompressTo8Bit
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import Interpretation from '@giro3d/giro3d/core/layer/Interpretation.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, LAKE_LEVEL, PEAK } from '../../shared/terrain.ts';
import { at, VALLEY, VIEW } from '../../shared/a-valley.ts';

const WINDOWS = [
  { value: [LAKE_LEVEL, PEAK] as [number, number], label: 'whole range' },
  { value: [LAKE_LEVEL, 900] as [number, number], label: 'lowlands only' },
  { value: [1200, PEAK] as [number, number], label: 'highlands only' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The layer shows float elevations as a grey image: min is black, max is white' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, terrain: false });
  instance.add(map);

  let layer: ColorLayer | null = null;
  const apply = ([min, max]: [number, number], label: string): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    // A colour layer whose source makes 32-bit heights; CompressTo8Bit brings them into 0..255.
    layer = new ColorLayer({
      interpretation: Interpretation.CompressTo8Bit(min, max),
      resolutionFactor: 1 / 2,
      source: new HeightFunctionSource(),
    });
    map.addLayer(layer);
    stage.say(`CompressTo8Bit(${min}, ${max}): ${label}`);
  };
  apply(WINDOWS[0]!.value, WINDOWS[0]!.label);
  stage.select('Window', { options: WINDOWS, value: WINDOWS[0]!.value, onChange: (w) => apply(w, WINDOWS.find((x) => x.value === w)!.label) });
  if (ctx.preview) stage.every(2200, (i) => apply(at(WINDOWS, i).value, at(WINDOWS, i).label));

  stage.orbit(instance, { ...VIEW.top, position: [0, -9000, 11000], spin: 0.4 });
  return stage.dispose;
};

export default mount;
