// NineSliceSprite({ image, width, height, insetx, insety }): corners keep their size
import { Application, NineSliceSprite, Sprite, Tween } from 'melonjs';
import { panelImage } from '../../shared/art-hero.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const img = panelImage();

  // For comparison: the same image just stretched by scale().
  const plain = new Sprite(110, 135, { image: img });
  plain.scale(3, 3);
  app.world.addChild(plain, 1);

  // width and height are required (the constructor throws without them); insets are lowercase x and y.
  const panel = new NineSliceSprite(330, 135, { image: img, width: 200, height: 120, insetx: 12, insety: 12 });
  app.world.addChild(panel, 1);

  const size = { w: 200 };
  const grow = new Tween(size)
    .to({ w: 260 }, { duration: 1400, yoyo: true, repeat: Infinity })
    .easing(Tween.Easing.Sinusoidal.InOut)
    .onUpdate(() => {
      panel.width = Math.floor(size.w);
    })
    .start();
  slider(stage.bar, 'panel width', [80, 280, 4], 200, (w) => {
    grow.stop();
    panel.width = w;
  });
  stage.caption('left: scale(3) smears the frame; right: nine-slice keeps it crisp');
});
