// sprite.scale(k) multiplies the current transform; identity() first makes it absolute
import { Application, Sprite } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

class Pulser extends Sprite {
  t = 0;
  absolute = true;
  override update(dt: number): boolean {
    this.t += dt * 0.003;
    const k = 2 + Math.sin(this.t);
    if (this.absolute) {
      this.currentTransform.identity();
      this.scale(k, k);
    } else {
      // Compounds: 1.0x, then 1.0x of that, and so on. Guarded here so the demo stays on screen.
      const next = 1 + Math.sin(this.t) * 0.03;
      if (this.currentTransform.val[0] !== undefined && this.currentTransform.val[0] * next < 5) this.scale(next, next);
    }
    return true;
  }
}

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const sheet = heroSheet();
  const a = new Pulser(140, 135, { image: sheet, framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  const b = new Pulser(340, 135, { image: sheet, framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  a.absolute = false;
  a.currentTransform.scale(2, 2);
  app.world.addChild(a, 1);
  app.world.addChild(b, 1);
  toggle(stage.bar, 'right sprite resets first', true, (v) => (b.absolute = v));
  stage.caption('left: scale() every frame (drifts); right: identity() then scale()');
});
