// A side-scroller on the built-in SAT world: ledges, a jumping hero, coins
import { Application, type CollisionResponse, collision, input, Rect, Renderable, type Renderer, Text, timer, Vector2d } from 'melonjs';
import { melonExample } from '../../shared/frame.ts';
import { COINS, LEVEL_W, PLATFORMS } from './level.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#1b2a49' });
  await app.init();
  // The setting above only paints the page behind the canvas; the frame clears to this.
  app.renderer.backgroundColor.parseCSS('#1b2a49');

  /** Ground and ledges: static bodies, drawn as plain rectangles. */
  class Platform extends Renderable {
    constructor(x: number, y: number, w: number, h: number) {
      super(x, y, w, h);
      this.anchorPoint.set(0, 0); // pos is the top-left, so draw() and the shape agree
      this.bodyDef = { type: 'static', shapes: [new Rect(0, 0, w, h)], collisionType: collision.types.WORLD_SHAPE };
    }
    override draw(renderer: Renderer): void {
      renderer.setColor('#3f6f4a');
      renderer.fillRect(this.pos.x, this.pos.y, this.width, this.height);
      renderer.setColor('#7bd389');
      renderer.fillRect(this.pos.x, this.pos.y, this.width, 4);
    }
  }

  /** The hero: a dynamic body moved by velocity, allowed two jumps between landings. */
  class Hero extends Renderable {
    jumpsLeft = 2;
    facing = 1;
    constructor(x: number, y: number) {
      super(x, y, 18, 26);
      this.anchorPoint.set(0, 0);
      this.bodyDef = {
        type: 'dynamic',
        shapes: [new Rect(0, 0, 18, 26)],
        collisionType: collision.types.PLAYER_OBJECT,
        maxVelocity: { x: 3, y: 12 }, // pixels per step on the built-in world
      };
    }
    override update(dt: number): boolean {
      const v = this.body.getVelocity();
      let vx = 0;
      if (input.isKeyPressed('left')) vx = -3;
      if (input.isKeyPressed('right')) vx = 3;
      if (vx !== 0) this.facing = Math.sign(vx);
      // isGrounded() is the whole "may jump" test; the second jump is a count we keep.
      if (app.world.adapter.isGrounded?.(this)) this.jumpsLeft = 2;
      let vy = v.y;
      if (input.isKeyPressed('jump') && this.jumpsLeft > 0) {
        vy = -9; // up is -Y
        this.jumpsLeft--;
      }
      this.body.setVelocity(vx, vy);
      // Fell off the world, or ran off its end: back to the start through the adapter.
      if (this.pos.y > 400 || this.pos.x > LEVEL_W - 30) app.world.adapter.setPosition(this, new Vector2d(40, 120));
      super.update(dt);
      return true;
    }
    override draw(renderer: Renderer): void {
      const { x, y } = this.pos;
      renderer.setColor('#ffcf56');
      renderer.fillRect(x, y, 18, 26);
      renderer.setColor('#1b2a49');
      renderer.fillRect(x + (this.facing > 0 ? 11 : 3), y + 7, 4, 5);
    }
  }

  let score = 0;
  const hud = new Text(10, 8, { font: 'Arial', size: 16, fillStyle: '#ffffff', text: 'coins 0' });
  hud.floating = true; // screen space: it stays put while the camera scrolls

  /** A coin: a sensor body, so it reports the touch without pushing back. */
  class Coin extends Renderable {
    t = Math.random() * 6;
    constructor(x: number, y: number) {
      super(x, y, 12, 12);
      this.anchorPoint.set(0, 0);
      this.bodyDef = { type: 'static', isSensor: true, shapes: [new Rect(0, 0, 12, 12)], collisionType: collision.types.COLLECTABLE_OBJECT };
    }
    onCollisionStart(_response: CollisionResponse, other: Renderable): void {
      if (!(other instanceof Hero)) return;
      // removeChild is deferred on the built-in world, so it is safe inside the callback.
      app.world.removeChild(this);
      hud.setText(`coins ${++score}`);
      // Put it back a little later, so the level never runs dry.
      const [cx, cy] = [this.pos.x, this.pos.y];
      timer.setTimeout(() => app.world.addChild(new Coin(cx, cy), 3), 4000);
    }
    override update(dt: number): boolean {
      this.t += dt / 1000;
      return true;
    }
    override draw(renderer: Renderer): void {
      const squash = Math.abs(Math.cos(this.t * 3)); // spin, faked by squashing x
      renderer.setColor('#ffd700');
      renderer.fillEllipse(this.pos.x + 6, this.pos.y + 6, 1 + 5 * squash, 6);
    }
  }

  for (const [x, y, w, h] of PLATFORMS) app.world.addChild(new Platform(x, y, w, h), 1);
  for (const [x, y] of COINS) app.world.addChild(new Coin(x, y), 3);
  const hero = new Hero(40, 120);
  app.world.addChild(hero, 4);
  app.world.addChild(hud, 10);

  // The camera may not leave the level, and follows the hero with some damping.
  app.viewport.setBounds(0, 0, LEVEL_W, 270);
  app.viewport.follow(hero, app.viewport.AXIS.BOTH, 0.1);

  input.bindKey(input.KEY.LEFT, 'left');
  input.bindKey(input.KEY.RIGHT, 'right');
  input.bindKey(input.KEY.UP, 'jump', true); // locked: one press is one jump
  input.bindKey(input.KEY.SPACE, 'jump', true);

  if (stage.preview) {
    // Cards have no keyboard: hold right, and tap jump on a beat (twice, for the double jump).
    input.triggerKeyEvent(input.KEY.RIGHT, true);
    const tap = (): void => {
      input.triggerKeyEvent(input.KEY.UP, true);
      timer.setTimeout(() => input.triggerKeyEvent(input.KEY.UP, false), 80);
    };
    timer.setInterval(() => {
      tap();
      timer.setTimeout(tap, 260);
    }, 1300);
  }
  stage.caption(stage.preview ? 'bodyDef, isGrounded, sensor coins' : 'Click the game, then ← → to run and ↑ or Space to jump (twice in the air)');
});
