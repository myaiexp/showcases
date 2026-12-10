// Layer visibility: switch colour layers on and off with ColorLayer.visible and listen to the event
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, at, overlay } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each switch sets layer.visible; the map is told to redraw' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));

  const layers = [
    new ColorLayer({ name: 'aerial', source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }),
    new ColorLayer({ name: 'grid', source: new StaticImageSource({ source: overlay('grid', '#ffd23a'), extent: VALLEY }) }),
    new ColorLayer({ name: 'rings', source: new StaticImageSource({ source: overlay('rings', '#ff5d8f'), extent: VALLEY }) }),
  ];
  for (const layer of layers) {
    map.addLayer(layer);
    // Every layer announces a change of visibility.
    const listen = layer.addEventListener.bind(layer);
    listen('visible-property-changed', (e) => stage.say(`${layer.name}: visible-property-changed -> ${e.visible}`));
    stage.toggle(layer.name ?? 'layer', {
      checked: true,
      onChange: (on) => {
        layer.visible = on;
        instance.notifyChange(map);
      },
    });
  }

  // A card blinks the grid and the rings in turn.
  if (ctx.preview) {
    stage.every(1200, (i) => {
      const layer = at(layers, 1 + (i % 2));
      layer.visible = !layer.visible;
      instance.notifyChange(map);
    });
  }

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
