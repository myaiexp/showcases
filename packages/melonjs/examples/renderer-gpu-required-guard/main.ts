// supportsDepthBuffer: the practical "is this a GPU backend" test, checked before building a 3D scene
import { Application, Camera3d, event, Light3d, Mesh, Text, timer, Vector3d, video } from 'melonjs';
import { cubeGeometry, paintChecker } from '../../shared/mesh-shapes.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, renderer: video.AUTO, cameraClass: Camera3d, backgroundColor: '#17202e' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#17202e');

  // A scene that genuinely needs a GPU backend fails loudly, not with a wrong picture.
  if (!app.renderer.supportsDepthBuffer) {
    app.world.addChild(new Text(320, 180, { font: 'sans-serif', size: 22, fillStyle: '#ff8a8a', textAlign: 'center', textBaseline: 'middle', text: 'This scene needs WebGL 2 or WebGPU\n(the renderer is ' + app.renderer.type + ')' }), 1);
    stage.caption('no GPU backend: scene not built');
    return;
  }

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(10, 4000);
  camera.orbit({ x: 0, y: 0, z: 0 }, 0.5, -0.4, 520);
  const cube = new Mesh(0, 0, { ...cubeGeometry(), texture: paintChecker(128, '#f2f2f2', '#d65a4a'), width: 170, lit: true });
  app.world.addChild(cube, 0);
  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.4, 0.8, 0.5] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.3 }));
  const axis = new Vector3d(0.2, 1, 0).normalize();
  event.on(event.GAME_UPDATE, () => {
    cube.currentTransform.identity();
    cube.rotate(timer.getTime() / 1300, axis);
  });
  stage.caption(`${app.renderer.type}: depth buffer ${app.renderer.supportsDepthBuffer}`);
});
