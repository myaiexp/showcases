// Bounding boxes: debug helpers that draw the box or sphere around every tile
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Boxes and spheres are what the camera tests when deciding which tiles to draw' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 }, maxSubdivisionLevel: 3 });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));
  map.helperColor = '#ffd23a';

  const set = (boxes: boolean, spheres: boolean): void => {
    map.showBoundingBoxes = boxes;
    map.showBoundingSpheres = spheres;
    instance.notifyChange(map);
    stage.say(`showBoundingBoxes = ${boxes}, showBoundingSpheres = ${spheres}`);
  };
  let boxes = true;
  let spheres = false;
  set(boxes, spheres);
  stage.toggle('Bounding boxes', { checked: true, onChange: (v) => set((boxes = v), spheres) });
  stage.toggle('Bounding spheres', { checked: false, onChange: (v) => set(boxes, (spheres = v)) });
  if (ctx.preview) stage.every(2200, (i) => set(i % 2 === 0, i % 2 === 1));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
