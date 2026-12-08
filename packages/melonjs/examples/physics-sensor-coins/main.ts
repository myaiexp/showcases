// isSensor: overlaps are reported, but nothing is pushed out
import { Application, collision, Rect, Sprite, Text, Vector2d, type Renderable } from 'melonjs';
import { COIN_FRAME, coinSheet, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const score = new Text(240, 30, { font: 'Arial', size: 22, fillStyle: '#ffd34d', textAlign: 'center', textBaseline: 'middle', text: 'coins: 0' });
  app.world.addChild(score, 9);
  let coins = 0;
  const sheet = coinSheet();

  const spawnCoin = (x: number, y: number): void => {
    const c = new Sprite(x, y, { image: sheet, framewidth: COIN_FRAME, frameheight: COIN_FRAME });
    c.addAnimation('spin', [0, 1, 2, 3, 4, 5], 90);
    c.setCurrentAnimation('spin');
    c.bodyDef = {
      type: 'static',
      isSensor: true,
      shapes: [new Rect(0, 0, COIN_FRAME, COIN_FRAME)],
      collisionType: collision.types.COLLECTABLE_OBJECT,
      collisionMask: collision.types.PLAYER_OBJECT,
    };
    // Hooks are plain methods on the instance; removeChild is deferred, so it is safe in a contact.
    (c as unknown as { onCollisionStart: (r: unknown, o: Renderable) => void }).onCollisionStart = () => {
      app.world.removeChild(c);
      score.setText(`coins: ${++coins}`);
    };
    app.world.addChild(c, 2);
  };
  const lay = (): void => {
    for (let i = 0; i < 7; i++) spawnCoin(60 + i * 60, 130 + (i % 2) * 20);
  };
  lay();

  class Hero extends Sprite {
    constructor() {
      super(20, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
      this.bodyDef = {
        type: 'dynamic',
        shapes: [new Rect(0, 0, HERO_FRAME, HERO_FRAME)],
        gravityScale: 0, // no fall: this hero flies at a steady speed
        collisionType: collision.types.PLAYER_OBJECT,
        collisionMask: collision.types.COLLECTABLE_OBJECT,
      };
      // The hero leaves the screen to wrap round: off screen, update and the body would stop.
      this.alwaysUpdate = true;
      this.addAnimation('walk', [0, 1, 2, 3], 100);
      this.setCurrentAnimation('walk');
    }
    override update(dt: number): boolean {
      // Velocity is pixels per step on the built-in world.
      this.body.setVelocity(2.2, 0);
      if (this.pos.x > 500) {
        app.world.adapter.setPosition(this, new Vector2d(-20, this.pos.y));
        lay();
      }
      return super.update(dt) || true;
    }
  }
  app.world.addChild(new Hero(), 3);
  stage.caption('coins are sensors: touched, never pushed');
});
