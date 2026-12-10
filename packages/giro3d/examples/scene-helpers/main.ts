// Scene helpers: Helpers.createGrid, createAxes, createArrow and addBoundingBox mark things in the scene
import { Color, Mesh, MeshStandardMaterial, SphereGeometry, Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Helpers from '@giro3d/giro3d/helpers/Helpers.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const z = heightAt(-900, -1700);
  const origin = new Vector3(-900, -1700, z);
  // A grid, a set of axes and an arrow, all in metres of the map's CRS.
  const grid = Helpers.createGrid(origin, 2000, 20);
  const axes = Helpers.createAxes(900);
  axes.position.copy(origin);
  const arrow = Helpers.createArrow(origin.clone().add(new Vector3(0, 0, 100)), origin.clone().add(new Vector3(1200, 800, 700)));
  const ball = new Mesh(new SphereGeometry(180, 20, 14), new MeshStandardMaterial({ color: '#ffd166' }));
  ball.position.set(-100, -600, z + 400);
  Helpers.addBoundingBox(ball, new Color('#ff4d6d')); // a box helper that follows the object
  const objects = [grid, axes, arrow, ball];
  objects.forEach((o) => instance.add(o));
  instance.add(new Mesh()); // placeholder keeps the scene non-empty while helpers update

  stage.orbit(instance, { position: [-3200, -5800, 2600], target: [-400, -1200, 500], spin: 0.4 });
  stage.toggle('Grid', { checked: true, onChange: (v) => { grid.visible = v; instance.notifyChange(); } });
  stage.toggle('Axes', { checked: true, onChange: (v) => { axes.visible = v; instance.notifyChange(); } });
  stage.toggle('Arrow', { checked: true, onChange: (v) => { arrow.visible = v; instance.notifyChange(); } });
  stage.say('Helpers: createGrid, createAxes, createArrow and addBoundingBox');
  return stage.dispose;
};

export default mount;
