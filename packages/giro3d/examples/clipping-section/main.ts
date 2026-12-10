// Clipping section: Entity3D.clippingPlanes cuts the terrain with a plane you can slide through it
import { DoubleSide, Mesh, MeshBasicMaterial, Plane, PlaneGeometry, Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview);

  // A horizontal plane facing down keeps everything below `level` (a flood line).
  const plane = new Plane(new Vector3(0, 0, -1), 0);
  map.clippingPlanes = [plane];
  const water = new Mesh(
    new PlaneGeometry(12000, 12000),
    new MeshBasicMaterial({ color: '#4cc9f0', transparent: true, opacity: 0.35, side: DoubleSide, depthWrite: false }),
  );
  instance.add(water);
  const setLevel = (level: number): void => {
    plane.constant = level; // keeps z <= level
    water.position.set(0, 0, level);
    water.updateMatrixWorld(true);
    map.clippingPlanes = [plane]; // reassign so the entity applies the change
    instance.notifyChange(map);
    stage.say(`Clipping plane at ${Math.round(level)} m: everything above is cut away`);
  };
  setLevel(1200);

  stage.orbit(instance, { position: [-2600, -9800, 5200], target: [0, -500, 900], spin: 0.4 });
  stage.slider('Cut level (m)', { min: 250, max: 2400, step: 10, value: 1200, onInput: setLevel });
  if (ctx.preview) stage.tick(instance, (_dt, t) => setLevel(1300 + 900 * Math.sin(t * 0.5)));
  return stage.dispose;
};

export default mount;
