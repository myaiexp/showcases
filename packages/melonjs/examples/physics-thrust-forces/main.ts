// Move with forces and velocities; the adapter overwrites any position you assign
import { Application, collision, input, Rect, Sprite, timer } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();

  input.bindKey(input.KEY.LEFT, 'left');
  input.bindKey(input.KEY.RIGHT, 'right');
  input.bindKey(input.KEY.UP, 'up');
  input.bindKey(input.KEY.DOWN, 'down');

  const wall = (x: number, y: number, w: number, h: number): void => {
    const s = new Sprite(x, y, { image: blockImage(w, h, '#2f4a6e') });
    s.bodyDef = { type: 'static', shapes: [new Rect(0, 0, w, h)], collisionType: collision.types.WORLD_SHAPE, collisionMask: collision.types.ALL_OBJECT };
    app.world.addChild(s, 1);
  };
  wall(240, 262, 480, 16);
  wall(240, 8, 480, 16);
  wall(8, 135, 16, 270);
  wall(472, 135, 16, 270);

  class Ship extends Sprite {
    constructor() {
      super(240, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
      this.bodyDef = {
        type: 'dynamic',
        shapes: [new Rect(4, 0, 24, 32)],
        gravityScale: 0, // floating
        frictionAir: 0.02, // slows it when no key is held
        maxVelocity: { x: 5, y: 5 }, // the top speed a force can reach
        collisionType: collision.types.PLAYER_OBJECT,
        collisionMask: collision.types.WORLD_SHAPE,
      };
      this.addAnimation('idle', [4, 5], 400);
      this.setCurrentAnimation('idle');
    }
    override update(dt: number): boolean {
      const f = 0.12;
      const fx = (input.isKeyPressed('right') ? f : 0) - (input.isKeyPressed('left') ? f : 0);
      const fy = (input.isKeyPressed('down') ? f : 0) - (input.isKeyPressed('up') ? f : 0);
      // Forces last one step: apply them every frame.
      if (fx !== 0 || fy !== 0) this.body.applyForce(fx, fy);
      const v = this.body.getVelocity();
      if (readout) readout.textContent = `velocity ${v.x.toFixed(2)}, ${v.y.toFixed(2)}`;
      super.update(dt);
      return true;
    }
  }
  const ship = new Ship();
  app.world.addChild(ship, 2);

  button(stage.bar, 'applyImpulse(0, -4)', () => ship.body.applyImpulse(0, -4));
  if (stage.preview) {
    const keys = [input.KEY.RIGHT, input.KEY.DOWN, input.KEY.LEFT, input.KEY.UP];
    let i = 0;
    timer.setInterval(() => {
      const k = keys[i++ % keys.length] ?? input.KEY.RIGHT;
      input.triggerKeyEvent(k, true);
      timer.setTimeout(() => input.triggerKeyEvent(k, false), 700);
    }, 1100);
  }
  stage.caption('click the game and hold the arrow keys to thrust');
});
