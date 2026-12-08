// A renderable with a bodyDef gets a body when it is added to the world
import { Application, collision, Ellipse, Rect, Sprite, timer } from 'melonjs';
import { blockImage, crateImage, discImage } from '../../shared/art-hero.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  // The floor: a static body is never moved or integrated.
  const floor = new Sprite(240, 245, { image: blockImage(480, 40, '#2f4a6e') });
  floor.bodyDef = {
    type: 'static',
    shapes: [new Rect(0, 0, 480, 40)],
    collisionType: collision.types.WORLD_SHAPE,
    collisionMask: collision.types.ALL_OBJECT,
  };
  app.world.addChild(floor, 1);

  let n = 0;
  const spawn = (): void => {
    const round = n++ % 2 === 1;
    const x = 60 + ((n * 97) % 360); // spread, and clear of what is still falling
    // The image is 36x36 whichever shape the body has; shapes are measured from the frame's top-left.
    const body = new Sprite(x, -20, { image: round ? discImage(18, '#ffd34d') : crateImage(36) });
    body.bodyDef = {
      type: 'dynamic',
      shapes: [round ? new Ellipse(18, 18, 36, 36) : new Rect(0, 0, 36, 36)],
      collisionType: collision.types.ENEMY_OBJECT,
      collisionMask: collision.types.ALL_OBJECT,
    };
    // Spawned above the screen: integration is gated on being in the viewport, so opt out of that.
    body.alwaysUpdate = true;
    app.world.addChild(body, 2);
    timer.setTimeout(() => app.world.removeChild(body), 7000);
  };
  timer.setInterval(spawn, 650);

  // 0.98 is the default: pixels per step squared, not metres per second squared.
  slider(stage.bar, 'gravity.y', [0, 2.5, 0.05], 0.98, (g) => {
    app.world.adapter.gravity.y = g;
  });
  stage.caption(`adapter: ${app.world.physic}; gravity.y = ${app.world.adapter.gravity.y}`);
});
