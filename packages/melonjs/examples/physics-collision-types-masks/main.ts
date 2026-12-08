// Two bodies collide only if each one's mask includes the other's type
import { Application, collision, Ellipse, Rect, Sprite, Text, timer } from 'melonjs';
import { blockImage, discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const floor = new Sprite(240, 225, { image: blockImage(480, 40, '#2f4a6e') });
  floor.bodyDef = { type: 'static', shapes: [new Rect(0, 0, 480, 40)], collisionType: collision.types.WORLD_SHAPE, collisionMask: collision.types.ALL_OBJECT };
  app.world.addChild(floor, 1);
  app.world.addChild(new Text(120, 20, { font: 'Arial', size: 16, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: 'solid: world + enemy' }), 5);
  app.world.addChild(new Text(360, 20, { font: 'Arial', size: 16, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: 'ghost: world only' }), 5);

  const ball = (x: number, ghost: boolean): void => {
    const s = new Sprite(x, 10, { image: discImage(15, ghost ? '#8a7cff' : '#ffd34d') });
    s.bodyDef = {
      type: 'dynamic',
      shapes: [new Ellipse(15, 15, 30, 30)],
      // Solid balls are ENEMY_OBJECT and hit WORLD + ENEMY; ghosts are NPC_OBJECT and only hit WORLD.
      collisionType: ghost ? collision.types.NPC_OBJECT : collision.types.ENEMY_OBJECT,
      collisionMask: ghost ? collision.types.WORLD_SHAPE : collision.types.WORLD_SHAPE | collision.types.ENEMY_OBJECT,
    };
    app.world.addChild(s, 2);
    timer.setTimeout(() => app.world.removeChild(s), 6000);
  };
  let i = 0;
  timer.setInterval(() => {
    ball(120 + (i % 2) * 2, false);
    ball(360 + (i % 2) * 2, true);
    i++;
  }, 800);
  stage.caption('the same drops, only the masks differ');
});
