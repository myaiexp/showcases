// Declare only the hooks you want; the dispatcher checks for them by name
import { Application, collision, Ellipse, Rect, Sprite, type CollisionResponse, type Renderable } from 'melonjs';
import { blockImage, discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  const n = { start: 0, active: 0, end: 0 };
  const show = (): void => {
    if (readout) readout.textContent = `onCollisionStart:  ${n.start}\nonCollisionActive: ${n.active} (every step in contact)\nonCollisionEnd:    ${n.end}`;
  };

  class Pad extends Sprite {
    constructor() {
      super(240, 200, { image: blockImage(200, 30, '#2f4a6e') });
      this.bodyDef = { type: 'static', shapes: [new Rect(0, 0, 200, 30)], collisionType: collision.types.WORLD_SHAPE, collisionMask: collision.types.ALL_OBJECT };
    }
    flash = 0;
    override update(dt: number): boolean {
      this.flash = Math.max(0, this.flash - dt);
      this.setTint(this.flash > 0 ? '#ffffff' : '#9fb4d6');
      return super.update(dt) || this.flash > 0;
    }
  }
  const pad = new Pad();
  app.world.addChild(pad, 1);

  class Ball extends Sprite {
    constructor() {
      super(240, 20, { image: discImage(14, '#ffd34d') });
      this.bodyDef = {
        type: 'dynamic',
        shapes: [new Ellipse(14, 14, 28, 28)],
        collisionType: collision.types.PLAYER_OBJECT,
        collisionMask: collision.types.WORLD_SHAPE,
        restitution: 0.8,
      };
    }
    onCollisionStart(_response: CollisionResponse, other: Renderable): void {
      n.start++;
      if (other === pad) pad.flash = 160;
      show();
    }
    onCollisionActive(): void {
      n.active++;
      show();
    }
    // The built-in adapter calls this with undefined, so no response is read here.
    onCollisionEnd(): void {
      n.end++;
      show();
    }
  }
  app.world.addChild(new Ball(), 2);
  stage.caption('start and end once per bounce; active every step in between');
});
