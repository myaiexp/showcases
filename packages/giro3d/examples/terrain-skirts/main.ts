// Terrain skirts: vertical walls around the map edge that close the block seen from the side
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, aerial, at } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Skirts hang below the edge of each tile by terrain.skirts.depth' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (enabled: boolean, depth: number): void => {
    map.terrain = { ...map.terrain, skirts: { enabled, depth } };
    instance.notifyChange(map);
    stage.say(enabled ? `skirts: { enabled: true, depth: ${depth} }` : 'skirts: { enabled: false }');
  };
  let depth = 800;
  let on = true;
  set(on, depth);
  stage.toggle('Skirts', { checked: true, onChange: (v) => set((on = v), depth) });
  stage.slider('Depth (m)', { min: 100, max: 3000, step: 50, value: depth, onInput: (v) => set(on, (depth = v)) });
  if (ctx.preview) stage.every(2000, (i) => set(true, at([400, 1500, 800], i)));

  stage.orbit(instance, { position: [-15000, -13000, 3200], target: [0, 0, 800], spin: 0.5, aboveGround: false });
  return stage.dispose;
};

export default mount;
