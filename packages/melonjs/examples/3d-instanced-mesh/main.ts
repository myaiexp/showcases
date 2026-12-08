// InstancedMesh: 400 copies of one cube in a single draw, each placed by a Matrix3d
import { Application, Camera3d, Color, event, InstancedMesh, Light3d, Matrix3d, timer } from 'melonjs';
import { cubeGeometry } from '../../shared/mesh-shapes.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#10121c', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#10121c');

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(20, 6000);
  camera.orbit({ x: 0, y: 0, z: 0 }, 0.6, -0.6, 1700);
  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.4, 0.8, 0.4] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.35 }));

  const N = 20;
  const field = new InstancedMesh(0, 0, { ...cubeGeometry(), width: 60, normalize: false, lit: true, instanceCount: N * N, instanceColors: true });
  app.world.addChild(field, 0);

  // One scratch matrix, reused: place an instance (in the geometry's units, scaled by width), then set its colour.
  const at = new Matrix3d();
  const colour = new Color();
  let amp = 1.4; // in geometry units: each instance matrix is in the cube's own space
  const place = (t: number) => {
    for (let i = 0; i < N * N; i++) {
      const gx = i % N;
      const gz = Math.floor(i / N);
      const wave = Math.sin(gx * 0.45 + t) * Math.cos(gz * 0.45 + t * 0.8);
      at.identity().translate((gx - N / 2) * 1.25, -wave * amp, (gz - N / 2) * 1.25);
      field.setInstance(i, at);
      field.setInstanceColor(i, colour.setColor(120 + wave * 120, 150 + gx * 4, 220 - wave * 60));
    }
  };
  event.on(event.GAME_UPDATE, () => place(timer.getTime() / 700));

  slider(stage.bar, 'wave height', [0, 4, 0.1], amp, (v) => (amp = v));
  stage.caption('InstancedMesh: 400 instances, one draw');
});
