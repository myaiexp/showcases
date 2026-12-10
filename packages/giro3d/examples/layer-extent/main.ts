// Layer extent: the extent option crops a colour layer to part of the map
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { at, VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const EXTENTS = [
  { value: VALLEY, label: 'Whole valley' },
  { value: new Extent(CRS, -6000, 0, -6000, 6000), label: 'West half' },
  { value: new Extent(CRS, -3000, 3000, -3000, 3000), label: 'Centre square' },
  { value: new Extent(CRS, -6000, 6000, -1000, 1000), label: 'East-west band' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The layer is not drawn outside its extent, so the map background shows' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, backgroundColor: '#1f3b57', lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));

  // The extent is fixed when the layer is made, so each choice builds a new layer.
  let layer: ColorLayer | null = null;
  const apply = (extent: Extent, label: string): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    // The same picture is stretched over the source's extent; the layer extent only crops it.
    layer = new ColorLayer({ extent, source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) });
    map.addLayer(layer);
    stage.say(`ColorLayer({ extent }): ${label}`);
  };
  apply(VALLEY, EXTENTS[0]!.label);
  stage.select('Layer extent', { options: EXTENTS, value: VALLEY, onChange: (e) => apply(e, EXTENTS.find((x) => x.value === e)!.label) });
  if (ctx.preview) stage.every(2200, (i) => apply(at(EXTENTS, i + 1).value, at(EXTENTS, i + 1).label));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
