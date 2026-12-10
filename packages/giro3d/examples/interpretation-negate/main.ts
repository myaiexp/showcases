// Interpretation negate: values read as depths instead of heights with negateValues
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Interpretation from '@giro3d/giro3d/core/layer/Interpretation.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The same numbers, read as heights or as depths' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  let layer: ElevationLayer | null = null;
  const apply = (depths: boolean): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    layer = new ElevationLayer({
      // Interpretation.Raw.withNegatedValues() flips the sign of every value.
      interpretation: depths ? Interpretation.Raw.withNegatedValues() : Interpretation.Raw,
      source: new HeightFunctionSource(),
      resolutionFactor: 1 / 4,
    });
    map.addLayer(layer);
    stage.say(depths ? 'negateValues: values are depths, ridges become valleys' : 'Raw: values are heights');
  };
  apply(false);
  stage.toggle('Values are depths', { checked: false, onChange: apply });
  if (ctx.preview) stage.every(2600, (i) => apply(i % 2 === 1));

  stage.orbit(instance, { position: [-3000, -9000, 4000], target: [0, 0, 0], spin: 0.4, aboveGround: false });
  return stage.dispose;
};

export default mount;
