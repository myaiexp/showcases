// Cel shading, an inverted-hull outline and a rim light on lit meshes
import { Application, Camera3d, event, Light3d, Mesh, timer, Vector3d } from 'melonjs';
import { cubeGeometry, sphereGeometry, torusGeometry } from '../../shared/mesh-shapes.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#e8dcc0', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#e8dcc0');

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(10, 4000);
  camera.orbit({ x: 0, y: 0, z: 0 }, 0.2, -0.35, 640);

  // One toon look for three shapes: three flat bands, a thick ink line, a pale rim.
  const toon = {
    lit: true,
    toonBands: 3,
    outlineWidth: 4,
    outlineMode: 'screen', // keep 4 pixels on screen, near or far
    outlineColor: '#1d1a2b',
    rimLight: 0.5,
    rimColor: '#9fd8ff',
  };
  const meshes = [
    new Mesh(-190, 0, { ...sphereGeometry(), ...toon, width: 150 }),
    new Mesh(0, 0, { ...torusGeometry(), ...toon, width: 190 }),
    new Mesh(190, 0, { ...cubeGeometry(), ...toon, width: 130 }),
  ];
  meshes[0]?.setTint('#e0604a');
  meshes[1]?.setTint('#4aa0e0');
  meshes[2]?.setTint('#f0c040');
  meshes.forEach((m, i) => app.world.addChild(m, i));

  // Toon bands need a Light3d with a direction; ambient alone has nothing to band.
  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.5, 0.7, 0.6] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.3 }));

  const spin = new Vector3d(0.3, 1, 0.1).normalize();
  event.on(event.GAME_UPDATE, () => {
    meshes.forEach((m, i) => {
      m.currentTransform.identity();
      m.rotate(timer.getTime() / (1300 + i * 300), spin);
    });
  });

  slider(stage.bar, 'toonBands', [1, 6, 1], 3, (v) => meshes.forEach((m) => (m.toonBands = v)));
  slider(stage.bar, 'outlineWidth', [0, 10, 0.5], 4, (v) => meshes.forEach((m) => (m.outlineWidth = v)));
  slider(stage.bar, 'rimLight', [0, 2, 0.1], 0.5, (v) => meshes.forEach((m) => (m.rimLight = v)));
  stage.caption('toonBands, outlineWidth, rimLight');
});
