// Adding layers: Map.addLayer returns a promise that resolves once the layer is ready
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, overlay } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Add the three layers in order; each button waits for its promise' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);

  const steps: [string, () => Promise<unknown>][] = [
    ['elevation layer', () => map.addLayer(new ElevationLayer({ name: 'terrain', source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }))],
    ['aerial colour layer', () => map.addLayer(new ColorLayer({ name: 'aerial', source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }))],
    ['grid colour layer', () => map.addLayer(new ColorLayer({ name: 'grid', source: new StaticImageSource({ source: overlay('grid', '#ffd23a'), extent: VALLEY }) }))],
  ];
  let next = 0;
  const addNext = (): void => {
    const step = steps[next];
    if (!step) {
      for (const layer of map.getLayers()) map.removeLayer(layer, { disposeLayer: true });
      next = 0;
      stage.say('all layers removed: start again');
      return;
    }
    next++;
    stage.say(`addLayer(${step[0]})...`);
    // The promise resolves when the layer has been initialised.
    step[1]().then(() => stage.say(`... ${step[0]} ready. layers on the map: ${map.layerCount}`));
  };
  stage.button('Add next layer', addNext);
  addNext();
  if (ctx.preview) stage.every(1600, addNext);

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
