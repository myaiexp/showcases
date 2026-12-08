// The docs' bootstrap: construct an Application, await init(), add a Text to the world
import { Application, Text, Tween } from 'melonjs';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  // The design resolution: everything below is authored in these 640x360 units,
  // and the canvas is scaled to fit its box.
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#202020' });
  // Mandatory since 20.0: builds the renderer, appends the canvas, starts the loop.
  await app.init();
  // The setting above only paints the page behind the canvas; the frame clears to this.
  app.renderer.backgroundColor.parseCSS('#202020');

  const hello = new Text(320, 180, {
    font: 'Arial',
    size: 72,
    fillStyle: '#FFFFFF',
    textAlign: 'center',
    textBaseline: 'middle',
    text: 'Hello World !',
  });
  // The second argument is the draw order (z).
  app.world.addChild(hello, 1);

  // The docs' "stamp": tween a holder, push the scale in onUpdate, so the card visibly runs.
  const driver = { scale: 3 };
  new Tween(driver)
    .to({ scale: 1 }, { duration: 900, yoyo: true, repeat: Infinity, repeatDelay: 600 })
    .easing(Tween.Easing.Back.Out)
    .onUpdate(() => {
      hello.currentTransform.identity();
      hello.scale(driver.scale);
    })
    .start();

  stage.caption(`renderer: ${app.renderer.type}`);
});
