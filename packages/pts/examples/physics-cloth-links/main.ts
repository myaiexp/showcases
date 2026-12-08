// A cloth built by hand: Body.init places the particles, Body.link joins neighbours, the top row is locked
import { Body, CanvasSpace, Color, Group, Pt, World, type Particle } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The top row is pinned and follows the pointer. Links keep neighbours a fixed distance apart; a breeze adds force.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  const cols = stage.preview ? 12 : 18;
  const rows = stage.preview ? 8 : 12;
  let world: World;
  let cloth: Body;
  let parts: Particle[] = []; // the Body's elements are Particles, though Group types them as Pt
  let wind = 1;

  space.add({
    start: () => {
      const w = space.width * 0.5;
      const gap = Math.min(w / (cols - 1), (space.height * 0.55) / (rows - 1));
      const grid = new Group();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) grid.push(new Pt(space.center.x + (c - (cols - 1) / 2) * gap, 14 + r * gap));
      }
      cloth = new Body().init(grid, 0.9); // one Particle per point
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          if (c + 1 < cols) cloth.link(i, i + 1, 0.9); // to the right
          if (r + 1 < rows) cloth.link(i, i + cols, 0.9); // downward
        }
      }
      parts = cloth as unknown as Particle[];
      for (let c = 0; c < cols; c++) parts[c]!.lock = true; // pin the top row
      world = new World(space.innerBound, 0.995, 600);
      world.add(cloth);
    },
    animate: (time, ftime) => {
      if (!world) return;
      const t = time / 1000;
      const gap = Math.abs(parts[1]!.x - parts[0]!.x) || 20;
      // the pinned row slides to the pointer, keeping its spacing
      for (let c = 0; c < cols; c++) parts[c]!.position = space.pointer.$add([(c - (cols - 1) / 2) * gap, -16]);
      // a breeze: a sideways force that varies along the cloth and with time
      for (let i = cols; i < parts.length; i++) parts[i]!.addForce(Math.sin(t * 1.3 + i * 0.3) * 60 * wind, 0);
      world.update(ftime);
      cloth.linksToLines().forEach((l, i, all) => {
        form.strokeOnly(Color.oklch(0.55 + (i / all.length) * 0.3, 0.13, 200 + (i / all.length) * 120).toMode('rgb', true).hex, 1.4).line(l);
      });
      form.fillOnly('#ffd166').points(parts.slice(0, cols), 2.5, 'circle');
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.9, margin: 0.2 });
  stage.slider('Wind', { min: 0, max: 4, step: 0.1, value: wind, onInput: (v) => (wind = v) });
  stage.say(stage.preview ? 'Body.init, Body.link, lock' : 'new Body().init(grid) → body.link(i, j, stiff) → particle.lock = true');
  return stage.dispose;
};

export default mount;
