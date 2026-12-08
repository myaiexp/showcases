// castGroundShadow: a cheap blob shadow that fades with height, shaped for a low sun
import { Application, Camera3d, Light3d, Mesh, Tween } from 'melonjs';
import { planeGeometry, sphereGeometry } from '../../shared/mesh-shapes.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#9ec8ee', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#9ec8ee');

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(20, 5000);
  camera.orbit({ x: 0, y: -60, z: 0 }, 0.3, -0.5, 1000);
  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.4, 0.8, 0.3] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.4 }));

  // The floor is the plane y = 60 (y grows downward). A flat plane has no height, so it casts nothing.
  const floor = new Mesh(0, 60, { ...planeGeometry(), width: 1100, lit: true, cullBackFaces: false, castGroundShadow: false });
  floor.setTint('#7aa860');
  app.world.addChild(floor, 0);

  // Name the floor with shadowGroundY: the blob lands there and fades as the ball rises.
  const balls = [-280, 0, 280].map((x, i) => {
    const ball = new Mesh(x, -40, {
      ...sphereGeometry(),
      width: 120,
      lit: true,
      castGroundShadow: true,
      shadowGroundY: 60,
      shadowOpacity: 0.55,
      shadowScale: 1.2,
    });
    ball.setTint(['#e0604a', '#f0c040', '#4aa0e0'][i] as string);
    app.world.addChild(ball, 0);
    new Tween(ball.pos)
      .to({ y: -260 }, { duration: 900 + i * 300, yoyo: true, repeat: Infinity, easing: Tween.Easing.Quadratic.Out })
      .start();
    return ball;
  });

  slider(stage.bar, 'shadowScale', [0, 2.5, 0.05], 1.2, (v) => balls.forEach((b) => (b.shadowScale = v)));
  slider(stage.bar, 'shadowOpacity', [0, 1, 0.05], 0.55, (v) => balls.forEach((b) => (b.shadowOpacity = v)));
  slider(stage.bar, 'shadowStretch', [1, 3, 0.1], 1, (v) => {
    for (const b of balls) {
      // Offset and stretch need the floor named, and a direction along the ground.
      b.shadowDirectionX = 1;
      b.shadowDirectionZ = 0;
      b.shadowStretch = v;
      b.shadowOffset = (v - 1) * 0.5;
    }
  });
  stage.caption('castGroundShadow + shadowGroundY');
});
