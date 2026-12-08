// offsetPath + inkEdge + clearance: an arrow beside each stroke, on the side with more room
import { clearance, expandBox, inkEdge, offsetPath, type PlacedStroke, type StrokePath, type TegakiPlugin, TegakiEngine, unionBoxes } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

function arrows(gap: number, lead: number): TegakiPlugin {
  const cache = new WeakMap<StrokePath, StrokePath>(); // a stroke's path is the same object until the layout changes
  function arrowFor(stroke: PlacedStroke, all: readonly PlacedStroke[]): StrokePath {
    let arrow = cache.get(stroke.path);
    if (arrow) return arrow;
    const others = all.filter((o) => o.entryIndex === stroke.entryIndex && o !== stroke).map((o) => o.path);
    const first = stroke.path.slice(0, lead); // the first part of the stroke
    const left = offsetPath(first, inkEdge(gap)); // parallel, `gap` px clear of the ink on the pen's left
    const right = offsetPath(first, inkEdge(gap, -1)); // and on its right
    arrow = clearance(left.pointAt(0.5), others) >= clearance(right.pointAt(0.5), others) ? left : right;
    cache.set(stroke.path, arrow);
    return arrow;
  }
  return {
    name: 'stroke-order-arrows',
    bounds: ({ strokes }) => unionBoxes(strokes.map((s) => expandBox(arrowFor(s, strokes).bounds(), 8))),
    underlay({ ctx, frame }) {
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (const s of frame.strokes) {
        const arrow = arrowFor(s, frame.strokes).points;
        const [a, b] = [arrow[arrow.length - 2], arrow[arrow.length - 1]];
        ctx.strokeStyle = ctx.fillStyle = s.state === 'pending' ? '#c9c2b0' : '#e5484d';
        ctx.beginPath();
        arrow.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.stroke();
        if (a && b) {
          const angle = Math.atan2(b.y - a.y, b.x - a.x);
          ctx.beginPath();
          ctx.moveTo(b.x + Math.cos(angle) * 6, b.y + Math.sin(angle) * 6);
          ctx.lineTo(b.x + Math.cos(angle + 2.5) * 5, b.y + Math.sin(angle + 2.5) * 5);
          ctx.lineTo(b.x + Math.cos(angle - 2.5) * 5, b.y + Math.sin(angle - 2.5) * 5);
          ctx.fill();
        }
      }
    },
  };
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Grey arrows are for strokes not yet written, red for the ones the pen has started. Each arrow takes the side with the larger clearance().' });
  const box = stage.pane({ paper: true });
  box.style.fontSize = stage.preview ? '54px' : '130px';

  const o = { gap: 6, lead: 0.45 };
  const engine = stage.own(
    new TegakiEngine(box, { text: 'Arrows', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 1.5 }, plugins: [arrows(o.gap, o.lead)] }),
  );
  const apply = (): void => engine.update({ plugins: [arrows(o.gap, o.lead)] });

  stage.slider('gap (px)', { min: 2, max: 20, step: 1, value: o.gap, onInput: (v) => ((o.gap = v), apply()) });
  stage.slider('lead (share of stroke)', { min: 0.15, max: 1, step: 0.05, value: o.lead, onInput: (v) => ((o.lead = v), apply()) });

  stage.say('offsetPath(path.slice(0, lead), inkEdge(gap, side))');
  return stage.dispose;
};

export default mount;
