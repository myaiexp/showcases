// A GLB file made in code: preloaded from a data URI, shown as a GLTFModel, one clip playing
import { Application, Camera3d, GLTFModel, Light3d, loader } from 'melonjs';
import { glbDataUri } from '../../shared/glb-sample.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#151c2c', cameraClass: Camera3d });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#151c2c');

  // type "glb": one self-contained binary. A data URI stands in for the file.
  await loader.preload([{ name: 'pair', type: 'glb', src: glbDataUri({ animated: true }) }], undefined, false);

  const camera = app.viewport as Camera3d;
  camera.setClipPlanes(10, 4000);
  camera.orbit({ x: 0, y: 0, z: 0 }, 0.35, -0.3, 700);
  app.world.addChild(new Light3d({ type: 'directional', direction: [-0.4, 0.7, 0.5] }));
  app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.35 }));

  // A model that is a game object rather than a scene: construct it from the parsed data.
  // scale is pixels per glTF unit; rightHanded defaults to true here (glTF is Y-up, right-handed).
  const data = loader.getGLTF('pair');
  if (!data) throw new Error('the glb did not load');
  const model = new GLTFModel(data, { scale: 220, lit: true });
  app.world.addChild(model, 0);
  const clips = model.getAnimationNames();
  model.setCurrentAnimation(clips[0] as string, { loop: true });

  slider(stage.bar, 'animationspeed', [0, 4, 0.1], 1, (v) => (model.animationspeed = v));
  stage.caption(`clips: ${clips.join(', ')}`);
});
