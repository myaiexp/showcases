// Bind a key to an action string, then poll the action; many keys can share one action
import { Application, input, Sprite, timer } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

const W = 480;
const H = 270;

class Hero extends Sprite {
  override update(dt: number): boolean {
    const speed = 0.2 * dt;
    let moving = false;
    if (input.isKeyPressed('left')) {
      this.pos.x -= speed;
      this.flipX(true);
      moving = true;
    }
    if (input.isKeyPressed('right')) {
      this.pos.x += speed;
      this.flipX(false);
      moving = true;
    }
    if (input.isKeyPressed('up')) {
      this.pos.y -= speed;
      moving = true;
    }
    if (input.isKeyPressed('down')) {
      this.pos.y += speed;
      moving = true;
    }
    this.pos.x = Math.min(W - 20, Math.max(20, this.pos.x));
    this.pos.y = Math.min(H - 30, Math.max(30, this.pos.y));
    this.setCurrentAnimation(moving ? 'walk' : 'idle');
    super.update(dt);
    return true;
  }
}

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(W, H, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  // Two keys, one action: the game code below never mentions a key code.
  input.bindKey(input.KEY.LEFT, 'left');
  input.bindKey(input.KEY.A, 'left');
  input.bindKey(input.KEY.RIGHT, 'right');
  input.bindKey(input.KEY.D, 'right');
  input.bindKey(input.KEY.UP, 'up');
  input.bindKey(input.KEY.W, 'up');
  input.bindKey(input.KEY.DOWN, 'down');
  input.bindKey(input.KEY.S, 'down');

  const hero = new Hero(240, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.addAnimation('walk', [0, 1, 2, 3], 100);
  hero.addAnimation('idle', [4, 5], 450);
  hero.setCurrentAnimation('idle');
  hero.scale(3, 3);
  app.world.addChild(hero, 1);

  if (stage.preview) {
    // A card has no keyboard: press and release the bound keys on a script.
    const route = [input.KEY.RIGHT, input.KEY.DOWN, input.KEY.LEFT, input.KEY.UP];
    let i = 0;
    let held: number | null = null;
    timer.setInterval(() => {
      if (held !== null) input.triggerKeyEvent(held, false);
      held = route[i++ % route.length] ?? null;
      if (held !== null) input.triggerKeyEvent(held, true);
    }, 900);
    stage.onDispose(() => {
      if (held !== null) input.triggerKeyEvent(held, false);
    });
  }
  stage.caption('click the game, then use the arrow keys or WASD');
});
