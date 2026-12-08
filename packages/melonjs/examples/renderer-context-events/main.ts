// ONCONTEXT_LOST and ONCONTEXT_RESTORED: the engine recovers, your own GPU handles are your job
import { Application, event, Sprite, Text, timer, Tween } from 'melonjs';
import { paintOrb } from '../../shared/art-props.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#14202a' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#14202a');

  const orb = new Sprite(320, 120, { image: paintOrb(90, 150) });
  app.world.addChild(orb, 1);
  new Tween(orb.pos).to({ x: 520 }, { duration: 1800, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).start();

  const log: string[] = [];
  const text = new Text(40, 220, { font: 'monospace', size: 15, fillStyle: '#d6ecff', textBaseline: 'top', text: 'events: none yet' });
  app.world.addChild(text, 2);
  const note = (what: string) => {
    log.push(what);
    text.setText(['events:', ...log.slice(-5)].join('\n'));
  };

  // Re-acquire anything you cached by raw handle here; the engine has already rebuilt its own.
  event.on(event.ONCONTEXT_LOST, () => note('ONCONTEXT_LOST'));
  event.on(event.ONCONTEXT_RESTORED, () => note(`ONCONTEXT_RESTORED (isContextValid: ${app.renderer.isContextValid})`));

  // The WebGL way to provoke a loss: the WEBGL_lose_context extension, then restore after a beat.
  const canvas = app.canvas;
  const gl = canvas.getContext('webgl2');
  const ext = gl?.getExtension('WEBGL_lose_context');
  button(stage.bar, ext ? 'lose context, restore in 1s' : 'lose context (unavailable)', () => {
    if (!ext) return;
    ext.loseContext();
    timer.setTimeout(() => ext.restoreContext(), 1000);
  });
  stage.caption(`renderer: ${app.renderer.type}`);
});
