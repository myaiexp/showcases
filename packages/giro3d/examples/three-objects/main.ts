// Three objects: plain three.js meshes and lights live in a Giro3D Instance next to its entities
import { AmbientLight, BoxGeometry, ConeGeometry, DirectionalLight, Group, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  // Instance.add accepts any Object3D: its coordinates are those of the instance's CRS (metres here).
  const group = new Group();
  const palette = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b794f6'];
  const geometries = [new BoxGeometry(260, 260, 260), new SphereGeometry(160, 24, 16), new ConeGeometry(150, 320, 24).rotateX(Math.PI / 2)];
  for (let i = 0; i < 12; i++) {
    const x = -2200 + (i % 4) * 1400 - 400;
    const y = -3000 + Math.floor(i / 4) * 1300;
    const mesh = new Mesh(geometries[i % 3]!, new MeshStandardMaterial({ color: palette[i % 5] }));
    mesh.position.set(x, y, heightAt(x, y) + 220);
    group.add(mesh);
  }
  instance.add(group);
  // Lights are objects too.
  const sun = new DirectionalLight('#fff4e0', 3);
  sun.position.set(-4000, -3000, 6000);
  instance.add(sun);
  instance.add(new AmbientLight('#b8c6d8', 1.6));

  stage.tick(instance, (_dt, t) => {
    group.children.forEach((m, i) => {
      m.rotation.z = t * (0.4 + (i % 3) * 0.2);
    });
  });
  stage.orbit(instance, { position: [-2600, -8000, 3600], target: [0, -1500, 600], spin: 0.35 });
  stage.toggle('Objects', { checked: true, onChange: (v) => { group.visible = v; instance.notifyChange(group); } });
  stage.say('Instance.add(object3d): meshes and lights next to the map, animated with stage.tick');
  return stage.dispose;
};

export default mount;
