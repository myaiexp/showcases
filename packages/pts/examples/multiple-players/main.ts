// Several players on one space: add and remove each independently
import { CanvasSpace, Create, Pt, type IPlayer } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Three players each draw one layer. Switch them off and on with the toggles.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  // each player is a small object that only knows its own layer
  const grid: IPlayer = {
    animate: () => {
      const pts = Create.gridPts(space.innerBound, Math.ceil(space.width / 28), Math.ceil(space.height / 28));
      form.fillOnly('rgba(255,255,255,0.18)').points(pts, 1.5, 'circle');
    },
  };
  const orbit: IPlayer = {
    animate: (time) => {
      const R = Math.min(space.width, space.height) * 0.3;
      Create.radialPts(space.center, R, 6, time / 1800).forEach((p, i) => form.fillOnly(`hsl(${i * 60},75%,62%)`).point(p, 8, 'circle'));
    },
  };
  const halo: IPlayer = {
    animate: () => {
      form.strokeOnly('#ffd166', 2).circle([space.pointer, new Pt(26, 26)]);
    },
  };
  const layers = [{ name: 'grid', player: grid, on: false }, { name: 'orbit', player: orbit, on: false }, { name: 'halo', player: halo, on: false }];
  const set = (i: number, on: boolean): void => {
    const l = layers[i]!;
    if (on === l.on) return;
    l.on = on;
    if (on) space.add(l.player); // gives the player an animateID
    else space.remove(l.player);
    stage.info(layers.map((x) => `${x.name.padEnd(6)} ${x.on ? 'added' : 'removed'}`).join('\n'));
  };
  layers.forEach((_l, i) => set(i, true));
  layers.forEach((l, i) => stage.toggle(l.name, { checked: true, onChange: (v) => set(i, v) }));

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  // cards: take layers away and bring them back, one at a time
  if (stage.preview) stage.every(1100, (n) => set(Math.floor(n / 2) % 3, n % 2 === 1));
  stage.say('space.add( player ), space.remove( player )');
  return stage.dispose;
};

export default mount;
