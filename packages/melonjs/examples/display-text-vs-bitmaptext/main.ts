// The same words as Text and as BitmapText, upscaled with nearest sampling beside pixel art
import { Application, BitmapText, Color, loader, Sprite, Text, Tween } from 'melonjs';
import { paintPixelHeart } from '../../shared/art-display.ts';
import { makeBitmapFont } from '../../shared/font-bitmap.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  // 160x90 drawn at whole multiples: every sprite pixel is a hard-edged block.
  const app = new Application(160, 90, { ...stage.settings, scaleMethod: 'fit', scaleRounding: 'integer', antiAlias: false, backgroundColor: '#14101c' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#14101c');

  // The bitmap face is hard-edged like every other texture: it keeps its edges when magnified.
  const font = makeBitmapFont();
  await loader.preload([{ name: 'sample', type: 'image', src: font.image.toDataURL() }], undefined, false);

  const heart = new Sprite(140, 45, { image: paintPixelHeart() });
  app.world.addChild(heart, 1);
  new Tween(heart.pos).to({ y: 38 }, { duration: 700, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).start();

  // Text: glyphs are anti-aliased by fillText before they ever reach the texture.
  app.world.addChild(new Text(6, 14, { font: 'sans-serif', size: 8, fillStyle: '#ffffff', textBaseline: 'top', text: 'Text: soft edges' }), 2);
  // BitmapText size is a RATIO of the authored size (22px), so a quarter keeps whole pixels only roughly.
  const bitmap = new BitmapText(6, 50, { font: 'sample', fontData: font.fnt, size: 0.5, fillStyle: new Color().parseCSS('#ffffff'), text: 'BitmapText: hard' });
  app.world.addChild(bitmap, 2);

  stage.caption('Text: anti-aliased glyphs. BitmapText: hard atlas.');
});
