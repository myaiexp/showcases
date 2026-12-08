// form.ctx is the raw canvas context, here used to clip moving stripes to a circle
import { CanvasSpace, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: stripes slide inside a clipped circle, glowing through the context shadow.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let glow = true;

  space.add((time) => {
    const c = stage.preview ? new Pt(space.center.x + Math.cos(time / 900) * 60, space.center.y + Math.sin(time / 700) * 25) : space.pointer;
    const r = Math.min(space.width, space.height) * 0.28;
    const g = form.ctx; // everything CanvasRenderingContext2D can do

    g.save();
    if (glow) {
      g.shadowColor = '#4dabff';
      g.shadowBlur = 24;
    }
    g.beginPath();
    g.arc(c.x, c.y, r, 0, Math.PI * 2);
    g.fillStyle = '#10172b';
    g.fill();
    g.shadowBlur = 0;
    g.clip(); // from here on, drawing is limited to the circle

    for (let i = -8; i < 16; i++) {
      const x = c.x - r + ((i * 22 + time / 25) % (r * 2 + 44)) - 22;
      form.strokeOnly(`hsl(${190 + i * 10},80%,62%)`, 9).line([new Pt(x, c.y - r), new Pt(x + r * 0.8, c.y + r)]);
    }
    g.restore();

    form.strokeOnly('rgba(255,255,255,0.6)', 2).circle([c, new Pt(r, r)]);
    stage.info('form.ctx.save(); ctx.clip(); ... form.line(...); ctx.restore();');
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.toggle('glow', { checked: glow, onChange: (v) => (glow = v) });
  stage.say('form.ctx.shadowBlur, form.ctx.clip(), form.ctx.restore()');
  return stage.dispose;
};

export default mount;
