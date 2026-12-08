// BitmapText: size is a RATIO, fillStyle is a tint, and the font is made in code
import { Application, BitmapText, Color, loader, timer } from 'melonjs';
import { makeBitmapFont } from '../../shared/font-bitmap.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#101820' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#101820');

  // font is the loaded name of the glyph page; fontData the BMFont text itself (or its loaded name).
  const font = makeBitmapFont();
  await loader.preload([{ name: 'sample', type: 'image', src: font.image.toDataURL() }], undefined, false);
  const make = (y: number, size: number, text: string, tint: string) => {
    const label = new BitmapText(320, y, { font: 'sample', fontData: font.fnt, size, text, fillStyle: new Color().parseCSS(tint), textAlign: 'center' });
    app.world.addChild(label, 1);
    return label;
  };
  const big = make(40, 2, 'SIZE 2 = DOUBLE', '#ffd700');
  const mid = make(130, 1, 'size 1 is the authored size', '#7fe0ff');
  make(190, 0.75, 'Fractional sizes resample the page image.', '#ff8aa0');
  const score = make(260, 3, '000000', '#ffffff'); // white is no tint at all

  // A recolour is a setter; no re-bake. Count a score up and cycle the tint.
  let n = 0;
  const hues = ['#ff4040', '#ffb020', '#60ff80', '#40c0ff', '#c080ff'];
  timer.setInterval(() => {
    n += 137;
    score.setText(String(n).padStart(6, '0'));
    score.fillStyle = new Color().parseCSS(hues[(n / 137) % hues.length] as string);
  }, 140);

  slider(stage.bar, 'size ratio', [0.5, 4, 0.25], 2, (v) => big.resize(v));
  stage.caption(`measureText: ${mid.measureText('size 1').width}px wide`);
});
