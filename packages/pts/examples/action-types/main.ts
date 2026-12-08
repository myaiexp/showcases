// The action callback hears every kind of pointer event; this prints the last few
import { CanvasSpace, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move, press, drag and release over the canvas. Each action type is logged with its position.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const log: { type: string; at: Pt }[] = [];
  const runs: { type: string; n: number; at: Pt }[] = [];
  const colors: Record<string, string> = { move: '#556', over: '#4dabff', out: '#4dabff', down: '#ffd166', up: '#ffd166', drag: '#ff8f5a', drop: '#ff5a7a', click: '#7bd88f' };

  space.add({
    animate: () => {
      log.forEach((e, i) => {
        const age = i / log.length;
        form.fillOnly(colors[e.type] ?? '#fff').point(e.at, 2 + age * 5, 'circle');
      });
      // the newest entries, newest at the top
      const rows = runs.slice(-7).reverse();
      form.font(12);
      rows.forEach((r, i) => {
        form.fillOnly(colors[r.type] ?? '#fff').text(new Pt(10, 18 + i * 15), `${r.type.padEnd(6)} x${String(r.n).padEnd(3)} ${Math.round(r.at.x)}, ${Math.round(r.at.y)}`);
      });
      stage.info(`the last ${rows.length} kinds of action, newest first (x = how many in a row):\n${rows.map((r) => `${r.type} x${r.n}`).join(' < ')}`);
    },
    action: (type, x, y) => {
      const at = new Pt(x, y);
      log.push({ type, at });
      const last = runs[runs.length - 1];
      if (last && last.type === type) {
        last.n++;
        last.at = at;
      } else runs.push({ type, n: 1, at });
      if (runs.length > 30) runs.shift();
      if (log.length > 40) log.shift();
    },
  });

  space.bindMouse().bindTouch().play();
  const ghost = createGhost(stage, space);
  stage.play(async () => {
    while (!stage.disposed) {
      const w = space.width;
      const h = space.height;
      await ghost.hover(w * 0.2, h * 0.7, 700);
      await ghost.drag([[w * 0.25, h * 0.7], [w * 0.5, h * 0.3], [w * 0.8, h * 0.6]], 1100);
      await ghost.tap(w * 0.6, h * 0.8);
      await stage.wait(300);
    }
  });
  stage.say('action( type, x, y, event ): move, down, drag, up, drop, click');
  return stage.dispose;
};

export default mount;
