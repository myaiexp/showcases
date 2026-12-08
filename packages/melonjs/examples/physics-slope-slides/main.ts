// A sloped segment collides correctly, but only frictionAir slows what slides on it
import { Application, collision, Ellipse, Polygon, Rect, Renderable, Sprite, timer, type Renderer } from 'melonjs';
import { blockImage, discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  // Three corners as a flat x, y list: the top of the slope, its foot and the bottom-left.
  const points: [number, number, number, number, number, number] = [0, 0, 360, 140, 0, 140];
  // The ramp is a custom renderable so the same polygon is drawn and collided.
  class Ramp extends Renderable {
    readonly poly: Polygon;
    constructor() {
      super(60, 70, 360, 140);
      this.anchorPoint.set(0, 0);
      this.poly = new Polygon(60, 70, points);
      this.bodyDef = { type: 'static', shapes: [new Polygon(0, 0, points)], collisionType: collision.types.WORLD_SHAPE, collisionMask: collision.types.ALL_OBJECT };
    }
    override draw(renderer: Renderer): void {
      renderer.setColor('#3b5b86');
      renderer.fill(this.poly);
    }
  }
  app.world.addChild(new Ramp(), 1);
  const floor = new Sprite(240, 258, { image: blockImage(480, 24, '#2f4a6e') });
  floor.bodyDef = { type: 'static', shapes: [new Rect(0, 0, 480, 24)], collisionType: collision.types.WORLD_SHAPE };
  app.world.addChild(floor, 1);

  timer.setInterval(() => {
    const ball = new Sprite(70, 30, { image: discImage(9, '#ffd34d') });
    ball.bodyDef = { type: 'dynamic', shapes: [new Ellipse(9, 9, 18, 18)], collisionType: collision.types.PLAYER_OBJECT, collisionMask: collision.types.WORLD_SHAPE };
    app.world.addChild(ball, 2);
    timer.setTimeout(() => app.world.removeChild(ball), 4500);
  }, 900);
  stage.caption('balls never settle on the slope: no surface friction in the built-in world');
});
