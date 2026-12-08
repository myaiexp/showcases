// Trail: a ribbon following a sprite, and another fed by hand with addPoint
import { Application, event, Sprite, timer, Trail, Tween } from 'melonjs';
import { paintOrb } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#0c1018' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#0c1018');

  // A comet on a looping path; the Trail takes a renderable as its target.
  const comet = new Sprite(100, 120, { image: paintOrb(26, 40) });
  app.world.addChild(comet, 3);
  const path = { a: 0 };
  new Tween(path).to({ a: Math.PI * 2 }, { duration: 3200, repeat: Infinity }).onUpdate(() => comet.pos.set(320 + Math.cos(path.a) * 220, 110 + Math.sin(path.a * 2) * 60)).start();

  // One argument: the options object (no x, y pair). widthCurve: 0 = head, 1 = tail.
  const ribbon = new Trail({ target: comet, length: 28, width: 22, lifetime: 650, widthCurve: [1, 0], gradient: ['#ffffff', '#ffb040', '#ff600000'] });
  ribbon.blendMode = 'additive';
  app.world.addChild(ribbon, 2);

  // No target: a slash. The ribbon follows whatever points you add.
  const slash = new Trail({ length: 18, width: 12, lifetime: 450, widthCurve: [0.2, 1, 0], gradient: ['#ffffff', '#7fe0ff00'] });
  slash.blendMode = 'additive';
  app.world.addChild(slash, 2);
  event.on(event.GAME_UPDATE, () => {
    const t = timer.getTime() / 450;
    // Points closer together than minDistance (4 px by default) are dropped.
    slash.addPoint(320 + Math.sin(t) * 190, 270 - Math.abs(Math.cos(t)) * 70);
  });

  slider(stage.bar, 'ribbon width', [2, 60, 1], 22, (v) => (ribbon.width = v));
  stage.caption('new Trail({ target, length, width, gradient })');
});
