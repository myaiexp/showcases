// scaleRounding: even pixels with bars, or the whole box with uneven pixels
import { Application, Sprite, Text, timer } from 'melonjs';
import { paintPixelHeart } from '../../shared/art-display.ts';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  // A small design resolution with nearest sampling (antiAlias off): the pixel-art setup.
  const app = new Application(160, 90, { ...stage.settings, scaleMethod: 'fit', antiAlias: false, backgroundColor: '#14101c' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#14101c');

  const hearts: Sprite[] = [];
  for (let i = 0; i < 5; i++) {
    const heart = new Sprite(20 + i * 30, 45, { image: paintPixelHeart() });
    app.world.addChild(heart, 1);
    hearts.push(heart);
  }
  const info = new Text(80, 80, { font: 'monospace', size: 8, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(info, 5);

  const apply = (rounding: 'integer' | 'fractional') => {
    // The rounding applies to scaleMethod "fit" only; the resize handler reads the setting.
    app.settings.scaleRounding = rounding;
    app.resize();
    const css = app.canvas.getBoundingClientRect().width / 160;
    info.setText(`${rounding}: x${css.toFixed(2)}`);
  };
  apply('integer');

  hearts.forEach((h, i) => {
    timer.setInterval(() => (h.pos.y = 45 + Math.round(Math.sin(timer.getTime() / 300 + i) * 6)), 100);
  });
  let manual = false;
  let integer = true;
  timer.setInterval(() => {
    if (manual) return;
    integer = !integer;
    apply(integer ? 'integer' : 'fractional');
  }, 2000);
  toggle(stage.bar, 'integer rounding', true, (on) => {
    manual = true;
    apply(on ? 'integer' : 'fractional');
  });
  stage.caption('scaleRounding: integer vs fractional');
});
