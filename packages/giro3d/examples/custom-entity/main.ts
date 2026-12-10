// Custom entity: an Entity3D subclass written out here, with its own objects, opacity and visibility
import { Color, ConeGeometry, Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Entity3D from '@giro3d/giro3d/entities/Entity3D.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

/** Marker poles planted on the ground: a cone with a bobbing ball, built once the entity is added. */
class Beacons extends Entity3D {
  private readonly _spots: [number, number][];
  private readonly _balls: Mesh[] = [];

  public constructor(spots: [number, number][]) {
    super({ object3d: new Group(), name: 'beacons' });
    this._spots = spots;
  }

  // Called by Instance.add: create the objects, and tell the base class about each one.
  protected override preprocess(): Promise<void> {
    const pole = new ConeGeometry(110, 1100, 16).rotateX(Math.PI / 2);
    const ball = new SphereGeometry(190, 20, 12);
    for (const [x, y] of this._spots) {
      const z = heightAt(x, y);
      const base = new Mesh(pole, new MeshBasicMaterial({ color: '#ff4d6d' }));
      base.position.set(x, y, z + 550);
      const top = new Mesh(ball, new MeshBasicMaterial({ color: '#ffd166' }));
      top.position.set(x, y, z + 1300);
      this.object3d.add(base, top);
      this.onObjectCreated(base); // links the mesh to this entity and sets up its materials
      this.onObjectCreated(top);
      this._balls.push(top);
    }
    return Promise.resolve();
  }

  /** Makes the balls bob; called by the example every frame. */
  public animate(t: number): void {
    this._balls.forEach((b, i) => {
      b.position.z += Math.sin(t * 2 + i) * 4;
    });
    this.notifyChange();
  }

  public tint(color: string): void {
    this._balls.forEach((b) => (b.material as MeshBasicMaterial).color.set(new Color(color)));
    this.notifyChange();
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const spots: [number, number][] = Array.from({ length: 9 }, (_, i) => [-2400 + (i % 3) * 1500, -3200 + Math.floor(i / 3) * 1400]);
  const beacons = new Beacons(spots);
  instance.add(beacons);

  stage.tick(instance, (_dt, t) => beacons.animate(t));
  stage.orbit(instance, { position: [-2800, -8200, 3400], target: [0, -1800, 500], spin: 0.4 });
  // opacity and visible come from Entity3D: the base class updates the materials of every object.
  stage.slider('Opacity', { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => { beacons.opacity = v; instance.notifyChange(beacons); } });
  stage.toggle('Visible', { checked: true, onChange: (v) => { beacons.visible = v; instance.notifyChange(beacons); } });
  stage.color('Ball colour', { value: '#ffd166', onInput: (c) => beacons.tint(c) });
  stage.say('class Beacons extends Entity3D: preprocess() builds objects, onObjectCreated() registers them');
  return stage.dispose;
};

export default mount;
