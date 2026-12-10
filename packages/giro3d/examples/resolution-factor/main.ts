// Resolution factor: textures generated at a fraction or multiple of the pixel size the tiles ask for
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { at, VALLEY, VIEW, overlay } from '../../shared/a-valley.ts';

const FACTORS = [
  { value: 1 / 16, label: '1/16' },
  { value: 1 / 4, label: '1/4' },
  { value: 1, label: '1 (default)' },
  { value: 2, label: '2' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Thin grid lines blur when the layer is generated at a lower resolution' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, backgroundColor: '#243b52' });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));

  let layer: ColorLayer | null = null;
  const apply = (factor: number, label: string): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    layer = new ColorLayer({
      resolutionFactor: factor,
      source: new StaticImageSource({ source: overlay('grid', '#ffffff', 2048), extent: VALLEY }),
    });
    map.addLayer(layer);
    stage.say(`resolutionFactor: ${label}`);
  };
  apply(1, '1 (default)');
  stage.select('resolutionFactor', { options: FACTORS, value: 1, onChange: (f) => apply(f, FACTORS.find((x) => x.value === f)!.label) });
  if (ctx.preview) stage.every(2000, (i) => apply(at(FACTORS, i).value, at(FACTORS, i).label));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
