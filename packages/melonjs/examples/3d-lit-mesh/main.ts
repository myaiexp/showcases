// 3D opt-in: cameraClass Camera3d, a hand-built Mesh, and two Light3d lights
import { Application, Camera3d, event, Light3d, Mesh, timer, Vector3d } from 'melonjs';
import { cubeGeometry, paintChecker } from '../../shared/mesh-shapes.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  // cameraClass is the whole opt-in: the world sorts on depth and draws in perspective.
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#141a2e', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#141a2e');

  // Y is down and +Z is away from the viewer: the inverse of OpenGL.
  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(10, 4000);
  camera.orbit({ x: 0, y: 0, z: 0 }, 0.5, -0.45, 520);

  // Raw geometry from code. lit: true shades it; normals are generated from the triangles.
  const cube = new Mesh(0, 0, { ...cubeGeometry(), texture: paintChecker(128), width: 180, lit: true });
  app.world.addChild(cube, 0);

  // A lit mesh needs both halves: a key light and an ambient fill. direction is where the
  // light GOES, in a Y-down space, so a sun overhead has a positive y.
  const sun = new Light3d({ type: 'directional', direction: [-0.4, 0.8, 0.5] });
  app.world.addChild(sun);
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.25 }));

  const spin = new Vector3d(0, 1, 0);
  event.on(event.GAME_UPDATE, () => {
    cube.currentTransform.identity();
    cube.rotate(timer.getTime() / 1400, spin);
  });

  slider(stage.bar, 'sun x', [-1, 1, 0.05], -0.4, (v) => sun.direction.set(v, sun.direction.y, sun.direction.z));
  slider(stage.bar, 'sun y', [-1, 1, 0.05], 0.8, (v) => sun.direction.set(sun.direction.x, v, sun.direction.z));
  stage.caption('Camera3d + Mesh { lit: true } + Light3d');
});
