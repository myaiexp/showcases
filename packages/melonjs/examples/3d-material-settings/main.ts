// Mesh material settings: emissive glow, a specular highlight, and an alpha cutout
import { Application, Camera3d, event, Light3d, Mesh, timer, Vector3d } from 'melonjs';
import { makeCanvas } from '../../shared/art-props.ts';
import { cubeGeometry, sphereGeometry } from '../../shared/mesh-shapes.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#10131f', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#10131f');

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(20, 5000);
  camera.orbit({ x: 0, y: 0, z: 0 }, 0.15, -0.25, 900);
  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.5, 0.5, 0.7] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.3 }));

  // Left: emissive, light added on top whatever the scene lights do.
  const lamp = new Mesh(-260, 0, { ...sphereGeometry(), width: 170, lit: true, emissive: [0.9, 0.35, 0.1] });
  lamp.setTint('#552211');
  // Middle: specular needs a non-zero shininess; the highlight moves as the sphere turns with the light fixed.
  const shiny = new Mesh(0, 0, { ...sphereGeometry(), width: 190, lit: true, specular: [1, 1, 1], shininess: 40 });
  shiny.setTint('#3a6fd8');
  // Right: a fence texture, with holes of alpha 0, cut out instead of blended.
  const [fence, g] = makeCanvas(128, 128);
  g.fillStyle = '#c8a060';
  for (let x = 0; x < 128; x += 32) g.fillRect(x + 4, 0, 18, 128);
  g.fillRect(0, 20, 128, 14);
  g.fillRect(0, 90, 128, 14);
  const wall = new Mesh(260, 0, { ...cubeGeometry(), width: 190, texture: fence, alphaCutoff: 0.5, textureFilter: 'nearest', lit: true });
  [lamp, shiny, wall].forEach((m, i) => app.world.addChild(m, i * 10));

  const axis = new Vector3d(0, 1, 0);
  event.on(event.GAME_UPDATE, () => {
    const a = timer.getTime() / 1500;
    for (const m of [shiny, wall]) {
      m.currentTransform.identity();
      m.rotate(a, axis);
    }
  });

  slider(stage.bar, 'shininess', [1, 120, 1], 40, (v) => (shiny.shininess = v));
  slider(stage.bar, 'emissive', [0, 2, 0.05], 0.9, (v) => (lamp.emissive = new Float32Array([v, v * 0.4, v * 0.1])));
  stage.caption('emissive | specular + shininess | alphaCutoff');
});
