// Per-vertex colours: a gradient inside one mesh, which a single tint cannot do
import { Application, Camera3d, Color, event, Light3d, Mesh, timer } from 'melonjs';
import { terrainGeometry } from '../../shared/mesh-shapes.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#cfe3f5', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#cfe3f5');

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(20, 8000);
  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.5, 0.7, 0.4] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.4 }));

  const terrain = new Mesh(0, 0, { ...terrainGeometry(28), width: 1100, lit: true, cullBackFaces: false });
  app.world.addChild(terrain, 0);

  // tint is per object. To vary colour across one mesh, write per-vertex colours:
  // here the colour follows the height of each vertex (y is negative upward).
  const low = new Color(60, 150, 70);
  const high = new Color(235, 235, 220);
  const mix = new Color();
  const paint = (snowLine: number) => {
    for (let i = 0; i < terrain.vertexCount; i++) {
      const height = -(terrain.originalVertices[i * 3 + 1] as number);
      mix.copy(low).lerp(high, Math.min(1, Math.max(0, (height - snowLine) * 8 + 0.5)));
      terrain.setVertexColor(i, mix);
    }
  };
  paint(0.1);

  event.on(event.GAME_UPDATE, () => camera.orbit({ x: 0, y: 0, z: 0 }, timer.getTime() / 4000, -0.5, 1500));
  slider(stage.bar, 'snow line', [0, 0.3, 0.01], 0.1, paint);
  stage.caption('mesh.setVertexColor(i, color)');
});
