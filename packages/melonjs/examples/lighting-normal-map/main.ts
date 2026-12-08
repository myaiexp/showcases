// A normal-mapped sprite: the same texture, lit from wherever the light is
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
  // The ambient sheet darkens everything and lights cut it; ambientLightingColor is the base
  // level added to every lit pixel of a normal-mapped sprite (black otherwise: pure black unlit).
  active.ambientLight.parseCSS('#00000099');
  active.ambientLightingColor.setColor(55, 55, 70);

  // normalMap takes a loader key or any image-like source, a canvas included.
  const slab = new Sprite(320, 180, { image: paintBumpColor(256), normalMap: paintBumpNormals(256) });
  slab.scale(1.3);
  app.world.addChild(slab, 1);

  // The light's height above the sprite plane: low rakes across the relief, high flattens it.
  const lamp = new Light2d(200, 120, 220, 220, '#ffe2b0', 0.35);
  lamp.lightHeight = 18;
  app.world.addChild(lamp, 5);
  new Tween(lamp.pos)
    .to({ x: 440, y: 250 }, { duration: 3000, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
    .start();

  slider(stage.bar, 'lightHeight', [4, 120, 2], 18, (v) => (lamp.lightHeight = v));
  slider(stage.bar, 'ambientLightingColor', [0, 200, 5], 55, (v) => active.ambientLightingColor.setColor(v, v, Math.min(255, v + 15)));
  stage.caption(`normalMap lighting (renderer: ${app.renderer.type})`);
});
