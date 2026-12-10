// Elevation resolution: resolutionFactor on an ElevationLayer trades terrain detail for speed
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, at } from '../../shared/a-valley.ts';

const FACTORS = [1 / 32, 1 / 16, 1 / 8, 1 / 4, 1].map((f) => ({ value: f, label: f === 1 ? '1' : `1/${1 / f}` }));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Fewer elevation pixels per tile means smoother, simpler ground' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  let layer: ElevationLayer | null = null;
  const apply = (factor: number, label: string): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    layer = new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: factor });
    map.addLayer(layer);
    stage.say(`ElevationLayer resolutionFactor: ${label}`);
  };
  apply(1 / 4, '1/4');
  stage.select('resolutionFactor', { options: FACTORS, value: 1 / 4, onChange: (f) => apply(f, FACTORS.find((x) => x.value === f)!.label) });
  if (ctx.preview) stage.every(2200, (i) => apply(at(FACTORS, i).value, at(FACTORS, i).label));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
