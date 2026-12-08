// camera.setFog: linear, exp2 and height-falloff fog over a receding avenue of cubes
import { Application, Camera3d, event, Light3d, Mesh, timer } from 'melonjs';
import { cubeGeometry } from '../../shared/mesh-shapes.ts';
import { select, slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const SKY = '#aab8c8';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: SKY, cameraClass: Camera3d });
  await app.init();
  // Fog colour defaults to the renderer background and follows it: things dissolve into the sky.
  app.renderer.backgroundColor.parseCSS(SKY);

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(20, 9000);
  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.3, 0.8, 0.4] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.35 }));

  // Two rows of pillars running away from the camera along +Z (z grows with distance).
  for (let i = 0; i < 24; i++) {
    for (const side of [-1, 1]) {
      const pillar = new Mesh(side * 260, 0, { ...cubeGeometry(), width: 120, lit: true });
      pillar.setTint(side < 0 ? '#c8553d' : '#3d7fc8');
      // The second argument is the depth: with Camera3d, z is a real distance.
      app.world.addChild(pillar, 300 + i * 320);
    }
  }

  const modes = ['linear', 'exp2', 'height falloff', 'off'] as const;
  type Mode = (typeof modes)[number];
  const apply = (m: Mode) => {
    if (m === 'linear') camera.setFog({ near: 1200, far: 6500 });
    else if (m === 'exp2') camera.setFog({ mode: 'exp2', density: 4e-4 });
    // Y is down, so fogHeight is the floor and the mist thickens below it.
    else if (m === 'height falloff') camera.setFog({ near: 600, far: 7000, fogHeight: 0, heightFalloff: 0.0025 });
    else camera.setFog(null);
    stage.caption(`setFog: ${m}`);
  };
  apply('linear');

  // The camera drifts forward and back so the fog line sweeps over the pillars.
  event.on(event.GAME_UPDATE, () => {
    const t = timer.getTime() / 1000;
    camera.setPosition(Math.sin(t * 0.5) * 120, -160, -300 + Math.sin(t * 0.3) * 200);
    camera.lookAt(0, 0, 3000);
  });

  let manual = false;
  let step = 0;
  timer.setInterval(() => {
    if (!manual) apply(modes[++step % modes.length] as Mode);
  }, 2500);
  select(stage.bar, 'fog', modes, 'linear', (m) => {
    manual = true;
    apply(m);
  });
  slider(stage.bar, 'exp2 density (x1e-4)', [1, 12, 0.5], 4, (v) => {
    manual = true;
    camera.setFog({ mode: 'exp2', density: v * 1e-4 });
  });
});
