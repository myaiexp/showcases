// Sprite3d billboard modes seen from an orbiting camera
import { Application, Camera3d, event, Mesh, Sprite3d, timer } from 'melonjs';
import { paintTree } from '../../shared/art-props.ts';
import { paintChecker, planeGeometry } from '../../shared/mesh-shapes.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#7fb6e8', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#7fb6e8');

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(20, 5000);

  // A floor: a flat quad seen from both sides (cullBackFaces false), width fits it to 900 units.
  const ground = new Mesh(0, 40, { ...planeGeometry(), texture: paintChecker(128, '#6fae5a', '#5a9a48', 12), width: 900, cullBackFaces: false });
  app.world.addChild(ground, 0);

  const modes: [string | boolean, number][] = [[false, -280], ['cylindrical', 0], ['spherical', 280]];
  modes.forEach(([billboard, x]) => {
    const tree = new Sprite3d(x, -40, {
      image: paintTree(120, 160),
      billboard,
      anchorPoint: 'bottom',
      transparent: true, // soft alpha edges need the transparent pass
    });
    tree.pos.y = 30;
    app.world.addChild(tree, 0);

  });

  const view = { yaw: 0.2, pitch: -0.35, auto: true };
  event.on(event.GAME_UPDATE, () => {
    if (view.auto) view.yaw = Math.sin(timer.getTime() / 2000) * 1.1;
    camera.orbit({ x: 0, y: -60, z: 0 }, view.yaw, view.pitch, 720);
  });

  select(stage.bar, 'camera', ['orbit automatically', 'front', 'side'] as const, 'orbit automatically', (m) => {
    view.auto = m === 'orbit automatically';
    if (m === 'front') view.yaw = 0;
    if (m === 'side') view.yaw = Math.PI / 2;
  });
  stage.caption('billboard: false | cylindrical | spherical');
});
