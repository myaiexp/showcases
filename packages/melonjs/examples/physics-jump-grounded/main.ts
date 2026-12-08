// isGrounded() on the adapter says whether the last step pushed the body up out of something
import { Application, collision, input, Rect, Sprite, timer } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();

  input.bindKey(input.KEY.LEFT, 'left');
  input.bindKey(input.KEY.RIGHT, 'right');
  input.bindKey(input.KEY.SPACE, 'jump', true); // locked: one press, one jump

  const solid = (x: number, y: number, w: number, h: number, color: string): void => {
    const s = new Sprite(x, y, { image: blockImage(w, h, color) });
    s.bodyDef = { type: 'static', shapes: [new Rect(0, 0, w, h)], collisionType: collision.types.WORLD_SHAPE, collisionMask: collision.types.ALL_OBJECT };
    app.world.addChild(s, 1);
  };
  solid(240, 255, 480, 30, '#2f4a6e');
  solid(130, 190, 130, 18, '#3b5b86');
  solid(350, 130, 130, 18, '#3b5b86');
  solid(-5, 135, 10, 270, '#2f4a6e');
  solid(485, 135, 10, 270, '#2f4a6e');

  class Hero extends Sprite {
    jumpsLeft = 2;
    constructor() {
      super(60, 200, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
      this.bodyDef = {
        type: 'dynamic',
        shapes: [new Rect(4, 0, 24, 32)],
        collisionType: collision.types.PLAYER_OBJECT,
        collisionMask: collision.types.WORLD_SHAPE,
        maxVelocity: { x: 6, y: 16 },
      };
      this.addAnimation('walk', [0, 1, 2, 3], 110);
      this.addAnimation('idle', [4, 5], 450);
      this.setCurrentAnimation('idle');
    }
    override update(dt: number): boolean {
      const grounded = app.world.adapter.isGrounded?.(this) ?? false;
      if (grounded) this.jumpsLeft = 2;
      const vy = this.body.getVelocity().y;
      const vx = (input.isKeyPressed('right') ? 3 : 0) - (input.isKeyPressed('left') ? 3 : 0);
      if (vx !== 0) this.flipX(vx < 0);
      this.setCurrentAnimation(vx !== 0 ? 'walk' : 'idle');
      if (input.isKeyPressed('jump') && this.jumpsLeft > 0) {
        this.jumpsLeft--;
        this.body.setVelocity(vx, -9.5); // up is -y
      } else {
        this.body.setVelocity(vx, vy);
      }
      if (readout) readout.textContent = `isGrounded: ${grounded}\njumps left: ${this.jumpsLeft}`;
      super.update(dt);
      return true;
    }
  }
  app.world.addChild(new Hero(), 3);

  if (stage.preview) {
    // A card has no keyboard: run to one side and the other, tapping jump.
    let dir = input.KEY.RIGHT;
    input.triggerKeyEvent(dir, true);
    timer.setInterval(() => {
      input.triggerKeyEvent(dir, false);
      dir = dir === input.KEY.RIGHT ? input.KEY.LEFT : input.KEY.RIGHT;
      input.triggerKeyEvent(dir, true);
    }, 2300);
    timer.setInterval(() => {
      input.triggerKeyEvent(input.KEY.SPACE, true);
      timer.setTimeout(() => input.triggerKeyEvent(input.KEY.SPACE, false), 80);
    }, 650);
    stage.onDispose(() => {
      input.triggerKeyEvent(input.KEY.RIGHT, false);
      input.triggerKeyEvent(input.KEY.LEFT, false);
    });
  }
  stage.caption('click the game: arrows move, Space jumps (twice)');
});
