// Light3d: a moving point light and a sweeping spot light over lit spheres and a floor
import { Application, Camera3d, event, Light3d, Mesh, timer } from 'melonjs';
import { planeGeometry, sphereGeometry } from '../../shared/mesh-shapes.ts';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#05060a', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#05060a');

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(20, 6000);
  camera.orbit({ x: 0, y: 0, z: 0 }, 0.35, -0.55, 1300);

  const floor = new Mesh(0, 60, { ...planeGeometry(), width: 1400, lit: true, cullBackFaces: false });
  floor.setTint('#8a8f9c');
  app.world.addChild(floor, 0);
  for (let i = 0; i < 9; i++) {
    const ball = new Mesh(((i % 3) - 1) * 300, 0, { ...sphereGeometry(), width: 150, lit: true });
    ball.setTint('#e8e8ee');
    app.world.addChild(ball, (Math.floor(i / 3) - 1) * 300);
  }

  // Options only: a Light3d has no x, y, z arguments. Colours are 0..1, not 0..255.
  const lamp = new Light3d({ type: 'point', position: [0, -150, 0], color: [1, 0.55, 0.2], range: 700, intensity: 1.6 });
  const beam = new Light3d({
    type: 'spot',
    position: [0, -700, 0],
    direction: [0, 1, 0],
    color: [0.4, 0.7, 1],
    range: 1400,
    innerConeAngle: 0.15,
    outerConeAngle: 0.4,
    intensity: 2,
  });
  const fill = new Light3d({ type: 'ambient', intensity: 0.08 });
  for (const l of [lamp, beam, fill]) app.world.addChild(l);

  // Light positions and directions are world coordinates read each frame: move them yourself.
  event.on(event.GAME_UPDATE, () => {
    const t = timer.getTime() / 1000;
    lamp.position.set(Math.cos(t) * 420, -150, Math.sin(t) * 420);
    beam.direction.set(Math.sin(t * 0.7) * 0.5, 1, Math.cos(t * 0.7) * 0.5);
  });

  toggle(stage.bar, 'point light', true, (on) => (lamp.intensity = on ? 1.6 : 0));
  toggle(stage.bar, 'spot light', true, (on) => (beam.intensity = on ? 2 : 0));
  stage.caption('Light3d: point, spot, ambient');
});
