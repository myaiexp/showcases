// Terrain segments: the grid resolution of each tile, drawn as a wireframe
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, at } from '../../shared/a-valley.ts';

const SEGMENTS = [4, 8, 16, 32, 64].map((n) => ({ value: n, label: `${n} segments` }));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each tile is a grid of segments × segments squares; more of them follow the terrain closer' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.wireframe = true;
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (segments: number): void => {
    map.terrain = { ...map.terrain, segments };
    instance.notifyChange(map);
    stage.say(`terrain.segments = ${segments}`);
  };
  set(8);
  stage.select('Segments', { options: SEGMENTS, value: 8, onChange: set });
  if (ctx.preview) stage.every(2000, (i) => set(at(SEGMENTS, i).value));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
