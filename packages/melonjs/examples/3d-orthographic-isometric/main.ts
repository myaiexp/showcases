// An orthographic Camera3d: the isometric look without isometric tile maths
import { Application, Camera3d, event, Light3d, Mesh, timer } from 'melonjs';
import { cubeGeometry } from '../../shared/mesh-shapes.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#23304a', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#23304a');

  const camera = app.viewport as Camera3d;
  camera.projection = 'orthographic';
  camera.orthoHeight = 900; // world units tall at zoom 1
  camera.setClipPlanes(50, 6000);
  // True isometric: a quarter turn, looking down atan(1/sqrt 2) (a negative pitch looks down).
  const yaw0 = Math.PI / 4;
  const pitch = -Math.atan(1 / Math.SQRT2);
  const centre = { x: 0, y: 0, z: 0 };
  camera.orbit(centre, yaw0, pitch, 1800);

  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.5, 0.8, 0.3] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.4 }));

  // A 7x7 field of columns of different heights. Y is down, so a taller column sits higher up (negative y).
  for (let gx = -3; gx <= 3; gx++) {
    for (let gz = -3; gz <= 3; gz++) {
      const h = 60 + ((gx * 7 + gz * 13 + 49) % 5) * 45;
      const col = new Mesh(gx * 130, -h / 2, { ...cubeGeometry(), width: 110, lit: true });
      col.scale(1, h / 110, 1); // width is uniform: scale() stretches the column to its height
      col.setTint(`rgb(${110 + (gx + 3) * 16}, ${150 + (gz + 3) * 10}, 215)`);
      app.world.addChild(col, gz * 130);
    }
  }

  // Turn the table slowly. Everything stays parallel: a column is the same size front and back.
  let turning = true;
  let yaw = yaw0;
  event.on(event.GAME_UPDATE, () => {
    if (turning) yaw = yaw0 + Math.sin(timer.getTime() / 2500) * 0.5;
    camera.orbit(centre, yaw, pitch, 1800);
  });

  toggle(stage.bar, 'orthographic', true, (on) => {
    camera.projection = on ? 'orthographic' : 'perspective';
    camera.fov = Math.PI / 6;
  });
  slider(stage.bar, 'orthoHeight', [400, 1600, 20], 900, (v) => (camera.orthoHeight = v));
  slider(stage.bar, 'yaw', [0, 6.28, 0.02], yaw0, (v) => {
    turning = false;
    yaw = v;
  });
  stage.caption("camera.projection = 'orthographic'");
});
