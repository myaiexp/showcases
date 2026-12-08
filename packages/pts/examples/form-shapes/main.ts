// CanvasForm draws points, arcs, ellipses, rects, polygons and curves, one per cell
import { CanvasSpace, Const, Create, Group, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Six CanvasForm drawing calls. Every shape sits in its own cell and moves a little.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    const t = time / 1000;
    const cells = Create.gridCells(space.innerBound, 3, 2);
    const calls = ['point( p, r, "circle" )', 'square( p, half )', 'arc( p, r, a0, a1 )', 'ellipse( p, [rx, ry], rot )', 'polygon( pts )', 'bezier( pts )'];
    const labels = ['point', 'square', 'arc', 'ellipse', 'polygon', 'bezier'];
    cells.forEach((cell, i) => {
      const c = new Pt((cell[0]!.x + cell[1]!.x) / 2, (cell[0]!.y + cell[1]!.y) / 2 + 8);
      const s = Math.min(cell[1]!.x - cell[0]!.x, cell[1]!.y - cell[0]!.y) * 0.27;
      const hue = 190 + i * 28;
      const col = `hsl(${hue},75%,62%)`;
      form.strokeOnly('rgba(255,255,255,0.1)', 1).rect(cell);
      form.fill(`hsla(${hue},75%,60%,0.3)`).stroke(col, 2);
      if (i === 0) form.point(c, s * (0.6 + 0.3 * Math.sin(t * 2)), 'circle');
      if (i === 1) form.square(c, s * (0.6 + 0.3 * Math.sin(t * 2)));
      if (i === 2) form.arc(c, s, t, t + Const.pi * 1.4);
      if (i === 3) form.ellipse(c, [s, s * 0.5], t);
      if (i === 4) form.polygon(Group.fromPtArray(Create.radialPts(c, s, 5, t)));
      if (i === 5) form.bezier(Group.fromArray([[c.x - s, c.y], [c.x - s * 0.4, c.y - s * (1 + Math.sin(t * 2))], [c.x + s * 0.4, c.y + s * (1 + Math.sin(t * 2))], [c.x + s, c.y]]));
      form.fillOnly('rgba(255,255,255,0.65)').font(10).alignText('center', 'alphabetic').text(new Pt((cell[0]!.x + cell[1]!.x) / 2, cell[0]!.y + 14), labels[i]!);
    });
    stage.info(calls.map((l) => `form.${l}`).join('\n'));
  });

  space.play();
  stage.say('form.point, square, arc, ellipse, polygon, bezier');
  return stage.dispose;
};

export default mount;
