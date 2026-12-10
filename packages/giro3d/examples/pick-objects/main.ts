// Pick objects: pickObjectsAt lists everything under the pointer, nearest first: a map, a cube and a sphere
import { BoxGeometry, Mesh, MeshStandardMaterial, SphereGeometry, Vector2 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer over the scene' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview);

  const make = (name: string, mesh: Mesh, x: number, y: number, lift: number): void => {
    mesh.name = name;
    mesh.position.set(x, y, heightAt(x, y) + lift);
    mesh.updateMatrixWorld(true);
    instance.add(mesh);
  };
  const red = new MeshStandardMaterial({ color: '#ff4d6d' });
  const blue = new MeshStandardMaterial({ color: '#4cc9f0' });
  make('cube', new Mesh(new BoxGeometry(500, 500, 500), red), -900, -1500, 250);
  make('sphere', new Mesh(new SphereGeometry(300, 24, 16), blue), 200, -800, 500);

  const describe = (at: Vector2): string => {
    const hits = instance.pickObjectsAt(at, { sortByDistance: true });
    if (hits.length === 0) return 'nothing under the pointer';
    return hits.map((h) => `${h.object.name || h.entity?.type || h.object.type} @ ${Math.round(h.distance)} m`).join('  ›  ');
  };

  stage.orbit(instance, { position: [-2400, -5200, 2600], target: [-300, -1100, 500], spin: 0.3 });
  if (ctx.preview) {
    // Cards have no pointer: sweep a pick position across the canvas every frame.
    stage.tick(instance, (_dt, t) => stage.say(describe(new Vector2(140 + Math.sin(t * 0.8) * 90, 100))));
  } else {
    instance.domElement.addEventListener(
      'pointermove',
      (e) => stage.say(describe(new Vector2(e.offsetX, e.offsetY))),
      { signal: stage.signal },
    );
  }
  void map;
  stage.say('Instance.pickObjectsAt(position, { sortByDistance: true })');
  return stage.dispose;
};

export default mount;
