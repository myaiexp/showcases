// shininess: a glint that moves with the light, in each light's own colour
import { Application, Light2d, Sprite, state, Tween } from 'melonjs';
import { paintBumpColor, paintBumpNormals } from '../../shared/art-normals.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#000000');

  const active = state.current();
  if (!active) throw new Error('no active stage');
  active.ambientLight.parseCSS('#00000088');
  active.ambientLightingColor.setColor(40, 40, 55);

  // Three slabs, one normal map each, with shininess 0 (matte), 16 (sheen), 96 (tight glint).
  const normals = paintBumpNormals(200);
  const color = paintBumpColor(200);
  const slabs = [0, 16, 96].map((shininess, i) => {
    const slab = new Sprite(120 + i * 200, 180, { image: color, normalMap: normals, shininess });
    app.world.addChild(slab, 1);
    return slab;
  });

  // Two lights of different colours: each leaves its own highlight, and they move independently.
  const warm = new Light2d(100, 120, 280, 280, '#ffb870', 0.35);
  const cool = new Light2d(540, 240, 280, 280, '#70b8ff', 0.35);
  warm.lightHeight = cool.lightHeight = 20;
  app.world.addChild(warm, 5);
  app.world.addChild(cool, 5);
  new Tween(warm.pos).to({ x: 540, y: 220 }, { duration: 3400, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).start();
  new Tween(cool.pos).to({ x: 100, y: 130 }, { duration: 2700, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).start();

  slider(stage.bar, 'right slab shininess', [0, 200, 2], 96, (v) => (slabs[2]!.shininess = v));
  stage.caption('shininess 0 | 16 | 96 (needs normalMap)');
});
