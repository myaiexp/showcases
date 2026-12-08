// raycast(from, to) returns the nearest hit: { renderable, point, normal, fraction } or null
import { Application, collision, Rect, Renderable, Sprite, Vector2d, type Renderer } from 'melonjs';
import { crateImage, discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const crates: Sprite[] = [];
  for (const [x, y, s] of [[380, 60, 50], [400, 170, 60], [90, 70, 44], [120, 190, 40], [260, 30, 36], [250, 230, 36]] as const) {
    const c = new Sprite(x, y, { image: crateImage(s) });
    c.bodyDef = { type: 'static', shapes: [new Rect(0, 0, s, s)], collisionType: collision.types.WORLD_SHAPE, collisionMask: collision.types.ALL_OBJECT };
    app.world.addChild(c, 1);
    crates.push(c);
  }
  const marker = new Sprite(0, 0, { image: discImage(6, '#ff3d6e') });
  app.world.addChild(marker, 4);

  class Beam extends Renderable {
    angle = 0;
    ex = 0;
    ey = 0;
    hit: Renderable | null = null;
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(dt: number): boolean {
      this.angle += dt * 0.0012;
      const from = new Vector2d(240, 135);
      const to = new Vector2d(240 + Math.cos(this.angle) * 400, 135 + Math.sin(this.angle) * 400);
      const hit = app.world.adapter.raycast?.(from, to) ?? null;
      this.hit = hit?.renderable ?? null;
      this.ex = hit ? hit.point.x : to.x;
      this.ey = hit ? hit.point.y : to.y;
      marker.alpha = hit ? 1 : 0;
      marker.setPosition(this.ex, this.ey);
      for (const c of crates) c.setTint(c === this.hit ? '#ffd34d' : '#ffffff');
      return true;
    }
    override draw(renderer: Renderer): void {
      renderer.lineWidth = 2; // a 1px line vanishes when the view is scaled down
      renderer.setColor('#ff3d6e');
      renderer.strokeLine(240, 135, this.ex, this.ey);
    }
  }
  app.world.addChild(new Beam(), 3);
  app.world.addChild(new Sprite(240, 135, { image: discImage(9, '#ffffff') }), 5);
  stage.caption('the beam ends where raycast says it hits');
});
