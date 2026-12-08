// A recycled label comes back with its base-class state reset: set floating and the rest again
import { Application, getPool, Sprite, Text, timer, Tween } from 'melonjs';
import { crateImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  const seen = new Set<Text>();
  let spawned = 0;

  const target = new Sprite(240, 170, { image: crateImage(70) });
  app.world.addChild(target, 1);

  const pop = (): void => {
    const x = 200 + (spawned % 5) * 20;
    // Typed pool: arguments are the Text constructor's.
    const label = getPool('text').get(x, 140, { font: 'Arial', size: 22, fillStyle: '#ffd34d', textAlign: 'center', textBaseline: 'middle', text: String(10 + (spawned++ % 90)) });
    label.alpha = 1; // the pooled label arrives reset: set what you need again
    seen.add(label);
    app.world.addChild(label, 5);
    new Tween(label.pos)
      .to({ y: 70 }, { duration: 800 })
      .easing(Tween.Easing.Quadratic.Out)
      .onUpdate(() => {
        label.alpha = Math.max(0, (label.pos.y - 70) / 70);
      })
      .onComplete(() => {
        app.world.removeChildNow(label, true); // keepalive: do not destroy it
        getPool('text').release(label); // hand it back: this one is yours to release
      })
      .start();
    if (readout) readout.textContent = `labels spawned: ${spawned}\ndistinct Text objects: ${seen.size}`;
  };
  timer.setInterval(pop, 160);
  stage.caption('spawned climbs; distinct objects stay near the number alive at once');
});
