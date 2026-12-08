// worldToLocal(x, y) gives screen coordinates and counts follow, offset, zoom and roll
import { Application, getPool, Sprite, Text, Tween, type Vector2d } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const cam = app.viewport;
  cam.setBounds(0, 0, 1200, 270);
  cam.zoom = 1.2;

  for (let i = 0; i < 30; i++) app.world.addChild(new Sprite(i * 40 + 20, 185, { image: blockImage(36, 30, '#2f4a6e') }), 1);
  const hero = new Sprite(100, 150, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.addAnimation('walk', [0, 1, 2, 3], 100);
  hero.setCurrentAnimation('walk');
  app.world.addChild(hero, 3);
  new Tween(hero.pos).to({ x: 1100 }, { duration: 8000, yoyo: true, repeat: Infinity }).start();
  cam.follow(hero, cam.AXIS.HORIZONTAL, 0.08);

  const tag = new Text(0, 0, { font: 'Arial', size: 14, fillStyle: '#ffd34d', textAlign: 'center', textBaseline: 'bottom', text: 'HERO (screen label)' });
  tag.floating = true; // placed in screen pixels
  class Tag extends Sprite {
    override update(dt: number): boolean {
      // With no third argument the result comes from the shared pool: release it, or pass your own vector.
      const p: Vector2d = cam.worldToLocal(hero.pos.x, hero.pos.y - 24);
      tag.setPosition(p.x, p.y);
      getPool('vector2d').release(p);
      return super.update(dt) || true;
    }
  }
  app.world.addChild(tag, 9);
  app.world.addChild(new Tag(0, 0, { image: blockImage(1, 1, '#000') }), 0);
  stage.caption('the label is floating; its position comes from worldToLocal each frame');
});
