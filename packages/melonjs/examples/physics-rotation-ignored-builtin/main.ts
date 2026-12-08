// The SAT world never reads body.angle: what turns is only the drawing
import { Application, collision, Ellipse, Rect, Renderable, Sprite, timer, Tween, type Renderer } from 'melonjs';
import { blockImage, discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const bar = new Sprite(240, 150, { image: blockImage(220, 24, '#ffd34d') });
  bar.bodyDef = { type: 'static', shapes: [new Rect(0, 0, 220, 24)], collisionType: collision.types.WORLD_SHAPE, collisionMask: collision.types.ALL_OBJECT };
  app.world.addChild(bar, 1);

  // The outline is the body as the solver sees it: it never turns.
  class Outline extends Renderable {
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override draw(renderer: Renderer): void {
      renderer.lineWidth = 2; // a 1px line vanishes when the view is scaled down
      renderer.setColor('#ff3d6e');
      renderer.strokeRect(130, 138, 220, 24);
    }
  }
  app.world.addChild(new Outline(), 4);

  const turn = { a: 0 };
  new Tween(turn)
    .to({ a: 0.6 }, { duration: 2000, yoyo: true, repeat: Infinity })
    .easing(Tween.Easing.Sinusoidal.InOut)
    .onUpdate(() => {
      bar.currentTransform.identity();
      bar.rotate(turn.a);
    })
    .start();

  let i = 0;
  timer.setInterval(() => {
    const ball = new Sprite(150 + (i++ % 5) * 45, 10, { image: discImage(10, '#4cc3ff') });
    ball.bodyDef = { type: 'dynamic', shapes: [new Ellipse(10, 10, 20, 20)], collisionType: collision.types.PLAYER_OBJECT, collisionMask: collision.types.WORLD_SHAPE };
    app.world.addChild(ball, 3);
    timer.setTimeout(() => app.world.removeChild(ball), 3500);
  }, 600);
  stage.caption('yellow: the drawn bar; red: the body the balls actually hit');
});
