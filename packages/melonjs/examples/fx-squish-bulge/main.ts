// SquishEffect plus scaleY: squash and stretch that keeps the volume
import { Application, Sprite, SquishEffect, Tween } from 'melonjs';
import { paintSlime } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1b2233' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1b2233');

  const holder = { scaleY: 1, y: 150 };
  const squish = new SquishEffect(app.renderer);

  // The docs apply the transform from the sprite's own update(), not from a tween's
  // onUpdate: a physics adapter may rewrite currentTransform before the sprites update.
  class Jelly extends Sprite {
    override update(dt: number): boolean {
      const feet = this.height * (1 - this.anchorPoint.y);
      this.currentTransform.identity().translate(0, feet).scale(1, holder.scaleY).translate(0, -feet);
      squish.setBulge(1 - holder.scaleY);
      this.pos.y = holder.y;
      super.update(dt);
      return true;
    }
  }
  const jelly = new Jelly(320, 150, { image: paintSlime(200) });
  jelly.addPostEffect(squish);
  app.world.addChild(jelly, 1);

  // A bounce: squash on landing, spring back with Back.Out (an elastic ease would tremble).
  const bounce = new Tween(holder)
    .to({ y: 190, scaleY: 0.65 }, { duration: 500, yoyo: true, repeat: Infinity, easing: Tween.Easing.Back.Out })
    .start();

  slider(stage.bar, 'scaleY (stops the bounce)', [0.4, 1.6, 0.01], 1, (v) => {
    bounce.stop();
    holder.scaleY = v;
  });
  stage.caption('scaleY about the feet + setBulge(1 - scaleY)');
});
