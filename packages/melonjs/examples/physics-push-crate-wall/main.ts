// An immovable contact wins the step: the shover absorbs the whole correction
import { Application, collision, Rect, Sprite } from 'melonjs';
import { blockImage, crateImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const solid = (x: number, y: number, w: number, h: number): void => {
    const s = new Sprite(x, y, { image: blockImage(w, h, '#2f4a6e') });
    s.bodyDef = { type: 'static', shapes: [new Rect(0, 0, w, h)], collisionType: collision.types.WORLD_SHAPE, collisionMask: collision.types.ALL_OBJECT };
    app.world.addChild(s, 1);
  };
  solid(240, 230, 480, 40);
  solid(430, 130, 30, 180); // the wall

  const crate = new Sprite(250, 190, { image: crateImage(44) });
  crate.bodyDef = {
    type: 'dynamic',
    shapes: [new Rect(0, 0, 44, 44)],
    collisionType: collision.types.ENEMY_OBJECT,
    collisionMask: collision.types.ALL_OBJECT,
    frictionAir: 0.4,
  };
  app.world.addChild(crate, 2);

  class Hero extends Sprite {
    constructor() {
      super(60, 192, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
      this.bodyDef = {
        type: 'dynamic',
        shapes: [new Rect(4, 0, 24, 32)],
        collisionType: collision.types.PLAYER_OBJECT,
        collisionMask: collision.types.WORLD_SHAPE | collision.types.ENEMY_OBJECT,
      };
      this.addAnimation('walk', [0, 1, 2, 3], 100);
      this.setCurrentAnimation('walk');
    }
    override update(dt: number): boolean {
      this.body.setVelocity(1.6, this.body.getVelocity().y); // always walking right, into the crate
      super.update(dt);
      return true;
    }
  }
  app.world.addChild(new Hero(), 3);
  stage.caption('the crate stops at the wall; the hero absorbs the overlap');
});
