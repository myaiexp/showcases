// Ground probe: Map.getElevation reads the terrain height under a marker that follows the pointer
import { Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Coordinates from '@giro3d/giro3d/core/geographic/Coordinates.js';
import { isMapPickResult } from '@giro3d/giro3d/core/picking/PickTilesAt.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer over the terrain' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview);

  const marker = new Mesh(new SphereGeometry(60, 16, 12), new MeshBasicMaterial({ color: '#ff3366' }));
  instance.add(marker);
  const probe = (x: number, y: number): void => {
    // Sampling can return several samples (one per elevation provider); take the first.
    const result = map.getElevation({ coordinates: new Coordinates(CRS, x, y) });
    const z = result.samples[0]?.elevation;
    if (z === undefined) return;
    marker.position.set(x, y, z + 60);
    marker.updateMatrixWorld(true);
    instance.notifyChange(marker);
    stage.say(`x ${Math.round(x)}, y ${Math.round(y)}: elevation ${z.toFixed(1)} m`);
  };

  stage.orbit(instance, { position: [-2600, -8800, 4800], target: [0, -500, 800], spin: 0.3 });
  if (ctx.preview) {
    stage.tick(instance, (_dt, t) => probe(Math.cos(t * 0.6) * 2800 - 500, Math.sin(t * 0.6) * 3200 - 200));
  } else {
    instance.domElement.addEventListener(
      'pointermove',
      (e) => {
        const hit = instance.pickObjectsAt(e, { where: [map] }).find(isMapPickResult);
        if (hit) probe(hit.point.x, hit.point.y);
      },
      { signal: stage.signal },
    );
    probe(0, 0);
  }
  return stage.dispose;
};

export default mount;
