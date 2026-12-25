// Centre-based origin: (0, 0) is the middle of the grid, x grows right and y grows down
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The marker orbits (0, 0). Left and up are negative.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 16) }));

  t.draw(() => {
    t.background(8, 10, 18);
    const { cols, rows } = t.grid!;

    // Axes through the origin: no translate needed, the origin already is the centre.
    t.charColor(70, 90, 130);
    t.char('-');
    t.line(-cols / 2, 0, cols / 2, 0);
    t.char('|');
    t.line(0, -rows / 2, 0, rows / 2);

    // point() with no arguments draws at the current origin.
    t.char('+');
    t.charColor(255);
    t.point();

    // translate() moves the origin, so the same point() lands somewhere else.
    const x = Math.round(Math.cos(t.secs) * cols * 0.3);
    const y = Math.round(Math.sin(t.secs) * rows * 0.35);
    t.push();
    t.translate(x, y);
    t.char('@');
    t.charColor(255, 150, 70);
    t.point();
    t.pop();

    // The readout is printed beside the marker, flipped to the other side near the right edge.
    t.printAlign(x > cols * 0.1 ? 'right' : 'left', 'middle');
    t.charColor(255, 220, 160);
    t.print(`(${x}, ${y})`, x + (x > cols * 0.1 ? -2 : 2), y);
  });

  return stage.dispose;
};

export default mount;
