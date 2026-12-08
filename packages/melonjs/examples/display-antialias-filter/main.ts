// setAntiAlias and setTextureFilter on a 16x16 pixel heart blown up 10x
import { Application, Sprite, Text, timer } from 'melonjs';
import { paintPixelHeart } from '../../shared/art-display.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const MODES = ['antiAlias on (smooth)', 'antiAlias off (hard everywhere)', 'antiAlias on, filter nearest', 'filter linear-mipmap'] as const;
type Mode = (typeof MODES)[number];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(320, 180, { ...stage.settings, antiAlias: true, backgroundColor: '#14101c' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#14101c');

  const heart = new Sprite(160, 80, { image: paintPixelHeart() });
  heart.scale(9);
  app.world.addChild(heart, 1);
  const label = new Text(160, 160, { font: 'monospace', size: 12, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(label, 2);

  // antiAlias drives the filter while textureFilter is "auto"; an explicit filter decouples them.
  const apply = (m: Mode) => {
    app.renderer.setTextureFilter('auto');
    app.renderer.setAntiAlias(m !== 'antiAlias off (hard everywhere)');
    if (m === 'antiAlias on, filter nearest') app.renderer.setTextureFilter('nearest');
    if (m === 'filter linear-mipmap') app.renderer.setTextureFilter('linear-mipmap');
    label.setText(m);
  };
  apply(MODES[0]);

  let manual = false;
  let n = 0;
  timer.setInterval(() => {
    if (!manual) apply(MODES[++n % MODES.length] as Mode);
  }, 1800);
  select(stage.bar, 'mode', MODES, MODES[0], (m) => {
    manual = true;
    apply(m);
  });
  stage.caption('renderer.setAntiAlias / setTextureFilter');
});
