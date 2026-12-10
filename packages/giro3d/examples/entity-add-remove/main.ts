// Adding and removing entities: Instance.add and remove, plus the entity-added and entity-removed events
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
  const stage = createStage(el, ctx, { hint: 'Each map is an entity: add as many as you like next to each other, remove them one by one' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));

  const report = (what: string): void => stage.say(`${what}: instance.getEntities().length = ${instance.getEntities().length}`);
  const on = instance.addEventListener.bind(instance);
  on('entity-added', () => report('entity-added'));
  on('entity-removed', () => report('entity-removed'));

  const maps: Map[] = [];
  let count = 0;
  const add = (): void => {
    if (maps.length >= 3) return;
    // Three side-by-side maps: each covers its own 4 km strip of x.
    const slot = maps.length;
    const strip = VALLEY.clone().set(CRS, -6000 + slot * 4000, -2000 + slot * 4000, -6000, 6000);
    const map = new Map({ extent: strip, lighting: { enabled: true, hillshadeZenith: 45 }, backgroundColor: '#24415f' });
    map.userData.n = ++count;
    instance.add(map);
    map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
    map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: slot === 1 ? overlay('grid', '#ffd23a') : aerial(ctx.preview), extent: VALLEY }) }));
    maps.push(map);
  };
  const remove = (): void => {
    const map = maps.pop();
    if (!map) return;
    for (const layer of map.getLayers()) map.removeLayer(layer, { disposeLayer: true });
    instance.remove(map);
  };
  stage.button('Add map', add);
  stage.button('Remove map', remove);
  add();
  add();
  if (ctx.preview) stage.every(1800, (i) => (i % 4 < 2 ? add() : remove()));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
