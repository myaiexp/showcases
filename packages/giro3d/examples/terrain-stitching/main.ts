// Terrain stitching: closing the cracks between tiles of different detail
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Coarse tiles next to fine ones can leave cracks; stitching welds the seams' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#ff3d81' }));
  const map = new Map({ extent: VALLEY, terrain: { enabled: true, stitching: true, segments: 8 }, subdivisionThreshold: 2.5 });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (stitching: boolean): void => {
    map.terrain = { ...map.terrain, stitching };
    instance.notifyChange(map);
    stage.say(`terrain.stitching = ${stitching}`);
  };
  set(true);
  stage.toggle('Stitching', { checked: true, onChange: set });
  if (ctx.preview) stage.every(2200, (i) => set(i % 2 === 1));

  stage.orbit(instance, { position: [-5200, -7800, 2600], target: [0, 600, 800], spin: 0.4 });
  return stage.dispose;
};

export default mount;
