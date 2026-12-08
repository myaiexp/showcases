// What SVGSpace cannot do: the same clip() call works on canvas and is ignored on svg
import { CanvasSpace, Pt, SVGSpace } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type AnyForm = ReturnType<CanvasSpace['getForm']> | ReturnType<SVGSpace['getForm']>;

// one drawing, with a clip() in the middle
function draw(form: AnyForm, size: Pt, time: number): void {
  const c = size.$divide(2);
  const r = Math.min(size.x, size.y) * 0.3;
  form.ctx.save();
  form.fill('#10172b').stroke('#fff', 2).circle([c, new Pt(r, r)]);
  form.clip(); // canvas: later drawing stays inside the circle. svg: warns once, does nothing
  for (let i = -6; i < 14; i++) {
    const x = c.x - r + ((i * 24 + time / 20) % (r * 2 + 60)) - 30;
    form.strokeOnly(`hsl(${180 + i * 12},80%,62%)`, 10).line([new Pt(x, c.y - r * 1.6), new Pt(x + r, c.y + r * 1.6)]);
  }
  form.ctx.restore();
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Both panes run the same code. SVG has no clipping, so its stripes spill out of the circle; it warns once and carries on.' });
  const canvas = stage.own(new CanvasSpace(stage.pane({ label: 'canvas: clipped' })).setup({ bgcolor: '#0e1220', retina: true }));
  const svg = stage.own(new SVGSpace(stage.pane({ svg: true, label: 'svg: clip ignored' })).setup({ bgcolor: '#0e1220' }));
  const cf = canvas.getForm();
  const sf = svg.getForm();
  canvas.add((time) => draw(cf, canvas.size, time));
  svg.add((time) => draw(sf, svg.size, time));
  canvas.play();
  svg.play();
  stage.info('Not supported in SVG (each warns once and draws nothing): clip(), imageData(), source-cropped image(), Img.pattern, offscreen buffers, composites such as source-in.\nUse CanvasSpace when a sketch needs them.');
  stage.say('form.clip() works on CanvasSpace, not SVGSpace');
  return stage.dispose;
};

export default mount;
