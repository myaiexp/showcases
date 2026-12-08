// type "obj": a Wavefront model written as text, preloaded and named in a Mesh
import { Application, Camera3d, event, Light3d, loader, Mesh, timer, Vector3d } from 'melonjs';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

/** An OBJ pyramid: v positions, vn normals, f v//vn faces (1-based), Y up as OBJ authors it. */
function pyramidObj(): string {
  const apex = [0, 1, 0];
  const base = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]];
  const lines = [`v ${apex.join(' ')}`, ...base.map((b) => `v ${b.join(' ')}`)];
  const normals = [[0, 0.45, -0.9], [0.9, 0.45, 0], [0, 0.45, 0.9], [-0.9, 0.45, 0], [0, -1, 0]];
  lines.push(...normals.map((n) => `vn ${n.join(' ')}`));
  // four sides (apex, base i, base i+1), then the underside as two triangles
  for (let i = 0; i < 4; i++) lines.push(`f 1//${i + 1} ${2 + i}//${i + 1} ${2 + ((i + 1) % 4)}//${i + 1}`);
  lines.push('f 2//5 4//5 3//5', 'f 2//5 5//5 4//5');
  return lines.join('\n');
}

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1a2230', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1a2230');

  const uri = `data:text/plain;base64,${btoa(pyramidObj())}`;
  await loader.preload([{ name: 'pyramid', type: 'obj', src: uri }], undefined, false);

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(10, 4000);
  camera.orbit({ x: 0, y: 0, z: 0 }, 0.4, -0.35, 520);
  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.4, 0.7, 0.5] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.3 }));

  // The Mesh default for rightHanded is false (a mirror); true is the rotation glTF uses.
  const mesh = new Mesh(0, 0, { model: 'pyramid', width: 190, height: 190, lit: true, rightHanded: true, cullBackFaces: false });
  mesh.setTint('#f0b040');
  app.world.addChild(mesh, 0);

  const axis = new Vector3d(0, 1, 0);
  event.on(event.GAME_UPDATE, () => {
    mesh.currentTransform.identity();
    mesh.rotate(timer.getTime() / 1200, axis);
  });
  toggle(stage.bar, 'cullBackFaces', false, (on) => (mesh.cullBackFaces = on));
  stage.caption(`obj vertices: ${loader.getOBJ('pyramid') ? 'parsed' : 'missing'}`);
});
