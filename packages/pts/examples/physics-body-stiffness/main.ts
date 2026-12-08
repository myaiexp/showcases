// Three squares of the same size, built with Body.fromGroup at stiffness 0.1, 0.4 and 1, dropped onto the floor
import { Body, CanvasSpace, Color, Particle, Polygon, World } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Same shape, three stiffnesses, and a heavy ball landing on each. Press Drop to go again.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1120', retina: true }));
  const form = space.getForm();

  const stiffness = [0.1, 0.4, 1];
  let world: World;
  let age = 0;

  const drop = (): void => {
    world = new World(space.innerBound, 0.998, 900);
    const size = Math.min(space.width / 9, space.height / 6);
    stiffness.forEach((stiff, i) => {
      const at: [number, number] = [space.width * (0.2 + i * 0.3), space.height - size * 1.15];
      const square = Polygon.rectangle(at, size * 2, size * 2);
            // stiff: 0 to 1; autoLink joins every pair of corners so the shape holds
      world.add(Body.fromGroup(square, stiff), `stiff-${stiff}`);
    });
    // a heavy ball above each square: it squashes the soft ones and barely dents the stiff one
    stiffness.forEach((_, i) => {
      const ball = new Particle(space.width * (0.2 + i * 0.3) + 4, size * 0.6).size(size * 0.45);
      ball.mass = 2500;
      world.add(ball);
    });
    world.drawBodies((b) => {
      const j = stiffness.findIndex((_, n) => world.body(n) === b);
      const hue = 30 + j * 120;
      form.fill(Color.oklch(0.6, 0.15, hue).toMode('rgb', true).hex + 'aa').stroke(Color.oklch(0.9, 0.1, hue).toMode('rgb', true).hex, 2.5, 'round').polygon(b);
      form.fillOnly('#fff').points(b, 2.5, 'circle');
    });
    world.drawParticles((p) => form.fillOnly('#ffd166').point(p, p.radius, 'circle'));
    age = 0;
  };

  space.add({
    start: drop,
    animate: (_t, ftime) => {
      if (!world) return;
      world.update(ftime);
      stiffness.forEach((s, i) => form.font(stage.preview ? 10 : 13).fillOnly('#cfd6ee').text([space.width * (0.12 + i * 0.3), 16], `stiff ${s}`));
      if ((age += ftime) > 6000) drop();
    },
  });

  space.bindMouse().bindTouch().play();
  stage.button('Drop', { onClick: drop });
  stage.slider('Gravity', { min: 100, max: 2000, step: 100, value: 900, onInput: (v) => world && (world.gravity = world.gravity.to(0, v)) });
  stage.say(stage.preview ? 'Body.fromGroup(shape, stiff)' : 'world.add(Body.fromGroup(square, stiff)): 0.1 · 0.4 · 1');
  return stage.dispose;
};

export default mount;
