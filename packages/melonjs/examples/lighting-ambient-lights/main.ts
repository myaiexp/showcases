// Stage.ambientLight is the darkness; each Light2d cuts a hole in it and glows additively
import { Application, level, Light2d, loader, state, Tween } from 'melonjs';
import { paintTileset, roomMap } from '../../shared/tiles-dungeon.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#000000');

  await loader.preload(
    [
      { name: 'tiles', type: 'image', src: paintTileset().toDataURL() },
      { name: 'room', type: 'tmx', data: roomMap() },
    ],
    undefined,
    false,
  );
  await level.load('room', { container: app.world, async: true });

  // The darkness: a dark sheet painted over the scene after the world. Its alpha is 0 by default,
  // and then the pass returns early and lights are just soft additive blobs.
  const darkness = state.current()?.ambientLight;
  if (!darkness) throw new Error('no active stage');
  darkness.parseCSS('#0b0b2ae6');

  // Light2d(x, y, radiusX, radiusY = radiusX, color, intensity). pos is the light's CENTRE.
  const lamps = [
    new Light2d(160, 150, 120, 120, '#ffb46a', 0.5),
    new Light2d(440, 230, 150, 90, '#7fd0ff', 0.5), // radiusY differs: an ellipse
    new Light2d(330, 90, 100, 100, '#ff7ab0', 0.5),
  ];
  lamps.forEach((l, i) => {
    l.softness = 0.8; // 0 is a hard rim; 1 fades from the centre to the edge
    app.world.addChild(l, 10 + i);
  });

  // The lights are renderables: move them by pos.
  lamps.forEach((l, i) => {
    new Tween(l.pos)
      .to({ x: l.pos.x + (i % 2 ? -150 : 160), y: l.pos.y + (i === 1 ? -80 : 70) }, { duration: 2400 + i * 500, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
      .start();
  });

  // setRadii resizes the glow, the hole and the bounds together; writing radiusX alone does nothing visible.
  slider(stage.bar, 'radius', [40, 260, 5], 120, (v) => lamps.forEach((l) => l.setRadii(v, v)));
  slider(stage.bar, 'softness', [0, 1, 0.05], 0.8, (v) => lamps.forEach((l) => (l.softness = v)));
  slider(stage.bar, 'darkness alpha', [0, 1, 0.02], 0.9, (v) => (darkness.alpha = v));
  stage.caption('Stage.ambientLight + Light2d');
});
