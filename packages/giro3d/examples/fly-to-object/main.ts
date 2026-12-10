// Fly to object: View.getDefaultPointOfView frames each object, View.goTo applies the interpolated views
import { BoxGeometry, ConeGeometry, Mesh, MeshStandardMaterial, SphereGeometry, Vector3, AmbientLight, DirectionalLight } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import type { PointOfView } from '@giro3d/giro3d/core/PointOfView.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a target to fly to, then keep exploring with the mouse' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const targets: Record<string, Mesh> = {};
  const add = (name: string, mesh: Mesh, x: number, y: number, lift: number, color: string): void => {
    mesh.material = new MeshStandardMaterial({ color });
    mesh.position.set(x, y, heightAt(x, y) + lift);
    mesh.updateMatrixWorld(true);
    instance.add(mesh);
    targets[name] = mesh;
  };
  add('Cube', new Mesh(new BoxGeometry(300, 300, 300)), -2200, -2600, 150, '#ff4d6d');
  add('Sphere', new Mesh(new SphereGeometry(220, 24, 16)), 1500, -300, 220, '#4cc9f0');
  add('Cone', new Mesh(new ConeGeometry(200, 500, 24).rotateX(Math.PI / 2)), -300, 3000, 250, '#ffd166');
  instance.add(new DirectionalLight('#fff4e0', 3).translateX(-3000).translateY(-3000).translateZ(5000));
  instance.add(new AmbientLight('#b8c6d8', 1.6));

  const camera = instance.view.camera;
  const controls = stage.orbit(instance, { position: [-2600, -9800, 5200], target: [0, -500, 900], spin: 0 });

  // A flight blends two points of view (origin and target) over time and applies each step with goTo().
  let flight: { from: PointOfView; to: PointOfView; t: number } | null = null;
  const fly = (name: string): void => {
    const mesh = targets[name];
    if (!mesh) return;
    const to = instance.view.getDefaultPointOfView(mesh);
    if (!to) return;
    const from: PointOfView = { origin: camera.position.clone(), target: controls.target.clone(), orthographicZoom: 1 };
    flight = { from, to, t: 0 };
    stage.say(`Flying to ${name}`);
  };
  stage.tick(instance, (dt) => {
    if (!flight) return;
    flight.t = Math.min(1, flight.t + dt / 2.2);
    const k = flight.t * flight.t * (3 - 2 * flight.t);
    const origin = new Vector3().lerpVectors(flight.from.origin, flight.to.origin, k);
    const target = new Vector3().lerpVectors(flight.from.target, flight.to.target, k);
    instance.view.goTo({ origin, target, orthographicZoom: 1 });
    controls.target.copy(target); // goTo does not move the controls' target by itself
    if (flight.t >= 1) flight = null;
  });
  for (const name of Object.keys(targets)) stage.button(name, () => fly(name));
  if (ctx.preview) stage.every(3200, (i) => fly(['Cube', 'Sphere', 'Cone'][i % 3]!));
  stage.say('View.getDefaultPointOfView(object) + View.goTo(pointOfView)');
  return stage.dispose;
};

export default mount;
