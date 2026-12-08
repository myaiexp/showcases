// Hard, soft and illumination-only lights side by side in the same darkness
import { Application, Light2d, Sprite, state, Text, Tween } from 'melonjs';
import { paintScene } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#000000');
  app.world.addChild(new Sprite(320, 180, { image: paintScene(640, 360) }), 1);
  const darkness = state.current()?.ambientLight;
  if (!darkness) throw new Error('no active stage');
  darkness.parseCSS('#05051acc');

  const label = (x: number, text: string) =>
    app.world.addChild(new Text(x, 330, { font: 'sans-serif', size: 14, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text }), 50);
  label(110, 'hard (softness 0)');
  label(320, 'soft (softness 0.9)');
  label(530, 'torch + wide opening');

  const hard = new Light2d(110, 190, 90, 90, '#ffd9a0', 0.5);
  const soft = new Light2d(320, 190, 90, 90, '#ffd9a0', 0.5);
  soft.softness = 0.9;
  // The hole is the light's own size. For a torch whose light should reach further than its flame
  // glow, add a bigger light that only cuts the darkness and draws nothing.
  const torch = new Light2d(530, 190, 50, 50, '#ff9a3a', 0.8);
  const opening = new Light2d(530, 190, 120, 120, '#ffffff', 0.5);
  opening.illuminationOnly = true;
  opening.softness = 0.7;
  for (const l of [hard, soft, opening, torch]) app.world.addChild(l, 10);

  for (const l of [hard, soft, torch, opening]) {
    new Tween(l.pos).to({ y: 150 }, { duration: 1500, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).start();
  }

  slider(stage.bar, 'darkness', [0, 1, 0.02], 0.8, (v) => (darkness.alpha = v));
  stage.caption('softness, illuminationOnly');
});
