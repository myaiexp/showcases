// A player object: start, animate, action and resize callbacks on one space
import { CanvasSpace, Circle, Pt, type IPlayer } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click or tap the canvas: action() adds a ripple. Resize the window: resize() is called.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true, resize: true }));
  const form = space.getForm();
  const counts = { start: 0, animate: 0, action: 0, resize: 0 };
  let ripples: { at: Pt; born: number }[] = [];
  let size = '';
  let now = 0;

  const player: IPlayer = {
    // called once, when the space is ready
    start: () => {
      counts.start++;
      size = `${Math.round(space.width)} x ${Math.round(space.height)}`;
    },
    // called on every frame
    animate: (time) => {
      counts.animate++;
      now = time;
      ripples = ripples.filter((r) => time - r.born < 1500);
      ripples.forEach((r) => {
        const k = (time - r.born) / 1500;
        form.strokeOnly(`rgba(255,209,102,${1 - k})`, 2).circle(Circle.fromCenter(r.at, 8 + k * 70));
      });
      form.fillOnly('#fff').font(12).text(new Pt(10, 18), `space ${size}`);
      stage.info(`start() x ${counts.start}\nanimate() x ${counts.animate}\naction() x ${counts.action}\nresize() x ${counts.resize}`);
    },
    // called for pointer events
    action: (type, x, y) => {
      counts.action++;
      if (type === 'down') ripples.push({ at: new Pt(x ?? 0, y ?? 0), born: now });
    },
    // called when the space changes size (needs resize: true in setup)
    resize: (s) => {
      counts.resize++;
      size = `${Math.round(s.x ?? 0)} x ${Math.round(s.y ?? 0)}`;
    },
  };
  space.add(player);

  space.bindMouse().bindTouch().play();
  const ghost = createGhost(stage, space);
  stage.play(async () => {
    while (!stage.disposed) {
      await ghost.tap(space.width * (0.2 + Math.random() * 0.6), space.height * (0.25 + Math.random() * 0.5));
      await stage.wait(500);
    }
  });
  stage.say('space.add( { start, animate, action, resize } )');
  return stage.dispose;
};

export default mount;
