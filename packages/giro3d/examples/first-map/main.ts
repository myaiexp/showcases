// Your first map: an Instance in a CRS, an Extent, a Map added to it, and the camera pointed at it
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The smallest map: no layers, so it shows its background colour' });
  // 1. An instance renders a scene in one coordinate system. EPSG:3857 is built in.
  const instance = stage.own(new Instance({ target: stage.root, crs: CoordinateSystem.epsg3857, backgroundColor: '#9fb8cc' }));
  // 2. A map covers an extent of that coordinate system: minX, maxX, minY, maxY, in metres.
  const extent = new Extent(CoordinateSystem.epsg3857, -6000, 6000, -4000, 4000);
  const map = new Map({ extent, backgroundColor: '#2b5d8a' });
  // 3. Adding the map to the instance starts its tiles.
  instance.add(map);

  stage.color('Map colour', { value: '#2b5d8a', onInput: (c) => { map.backgroundColor = c; instance.notifyChange(map); } });
  if (ctx.preview) stage.every(1500, (i) => { map.backgroundColor = at(['#2b5d8a', '#8a3d2b', '#3d8a4a', '#6a2b8a'], i); instance.notifyChange(map); });

  // 4. The camera is a three.js camera: here it looks down at the middle of the map.
  stage.orbit(instance, { position: [-2000, -9000, 8000], target: [0, 0, 0], spin: 0.4 });
  stage.say(`Instance(epsg3857) + Map(extent ${extent.dimensions().x} × ${extent.dimensions().y} m)`);
  return stage.dispose;
};

export default mount;
