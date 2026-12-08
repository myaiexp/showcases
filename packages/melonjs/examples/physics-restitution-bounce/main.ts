// restitution is a bodyDef field: 0 stops dead, close to 1 keeps almost all the speed
import { Application, collision, Ellipse, Rect, Sprite, Text, timer, Vector2d } from 'melonjs';
import { blockImage, discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

const BOUNCES = [0.2, 0.6, 0.95];
const COLORS = ['#4cc3ff', '#ffd34d', '#ff6b6b'];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const floor = new Sprite(240, 215, { image: blockImage(480, 40, '#2f4a6e') });
  floor.bodyDef = { type: 'static', shapes: [new Rect(0, 0, 480, 40)], collisionType: collision.types.WORLD_SHAPE, restitution: 0.95 };
  app.world.addChild(floor, 1);

  const balls = BOUNCES.map((restitution, i) => {
    const x = 100 + i * 140;
    const ball = new Sprite(x, 30, { image: discImage(16, COLORS[i] ?? '#fff') });
    ball.bodyDef = {
      type: 'dynamic',
      shapes: [new Ellipse(16, 16, 32, 32)],
      collisionType: collision.types.PLAYER_OBJECT,
      collisionMask: collision.types.WORLD_SHAPE,
      restitution,
    };
    app.world.addChild(ball, 2);
    app.world.addChild(new Text(x, 240, { font: 'Arial', size: 18, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: `restitution ${restitution}` }), 3);
    return ball;
  });

  // Put them back at the top now and then, so the card keeps bouncing.
  timer.setInterval(() => {
    balls.forEach((b, i) => {
      app.world.adapter.setPosition(b, new Vector2d(100 + i * 140, 30));
      app.world.adapter.setVelocity(b, new Vector2d(0, 0));
    });
  }, 5000);
  stage.caption('same drop, three restitutions');
});
