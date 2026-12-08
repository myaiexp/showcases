// container.alpha is composed at draw time; setChildsProperty('alpha') overwrites the children
import { Application, Container, Sprite, Tween } from 'melonjs';
import { crateImage } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();

  const group = new Container(60, 70, 360, 130);
  const crates = [0, 1, 2].map((i) => {
    const c = new Sprite(60 + i * 120, 65, { image: crateImage(80) });
    c.alpha = 1 - i * 0.25; // each keeps a value of its own: 1, 0.75, 0.5
    group.addChild(c, i + 1);
    return c;
  });
  app.world.addChild(group, 1);
  const show = (): void => {
    if (readout) readout.textContent = `group.alpha = ${group.alpha.toFixed(2)}\nchild alphas = ${crates.map((c) => c.alpha.toFixed(2)).join(', ')}`;
  };

  // Fading the group: the children's own alphas are untouched, they multiply at draw time.
  const fade = { a: 1 };
  const tween = new Tween(fade)
    .to({ a: 0.2 }, { duration: 1400, yoyo: true, repeat: Infinity })
    .onUpdate(() => {
      group.alpha = fade.a;
      show();
    })
    .start();

  button(stage.bar, 'setChildsProperty("alpha", 0.3)', () => {
    tween.stop(); // freeze the fade so the rewritten values read clearly
    group.alpha = 1;
    group.setChildsProperty('alpha', 0.3, true); // assigned: the children now read 0.3 for good
    show();
  });
  stage.caption('the group fades; the children keep 1, 0.75, 0.5 underneath');
});
