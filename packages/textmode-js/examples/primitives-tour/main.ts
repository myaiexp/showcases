// 2D primitives: point, rect, line, ellipse, triangle, arc and bezierCurve side by side
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Set the glyph and colours first, then call a primitive.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));

  t.draw(() => {
    t.background(8, 10, 20);
    const { cols, rows } = t.grid!;
    // Four cells across, two down: each primitive gets a slot and is drawn around its centre.
    const w = cols / 4;
    const h = rows / 2;
    const slot = (i: number, fn: () => void): void => {
      t.push();
      t.translate(-cols / 2 + w * (i % 4) + w / 2, -rows / 2 + h * Math.floor(i / 4) + h / 2);
      fn();
      t.pop();
    };
    const s = Math.min(w, h) * 0.8;
    const a = t.secs;

    slot(0, () => {
      t.char('+');
      t.charColor(255);
      t.translate(Math.cos(a * 2) * s * 0.3, Math.sin(a * 2) * s * 0.3);
      t.point();
    });
    slot(1, () => {
      t.char('#');
      t.charColor(255, 140, 90);
      t.rect(s * (0.6 + 0.3 * Math.sin(a)), s * 0.6);
    });
    slot(2, () => {
      t.char('/');
      t.charColor(120, 255, 170);
      t.line(-s / 2, s / 2, s / 2, -s / 2 + Math.sin(a * 2) * s * 0.3);
    });
    slot(3, () => {
      t.char('o');
      t.charColor(120, 200, 255);
      t.ellipse(s * 0.9, s * (0.5 + 0.2 * Math.sin(a)));
    });
    slot(4, () => {
      t.char('^');
      t.charColor(255, 220, 110);
      t.triangle(-s / 2, s / 2, s / 2, s / 2, Math.sin(a) * s * 0.3, -s / 2);
    });
    slot(5, () => {
      t.char('=');
      t.charColor(255, 120, 200);
      // Angles are in degrees; this arc sweeps open and closed.
      t.arc(s * 0.9, s * 0.9, 0, 90 + 180 * (Math.sin(a) * 0.5 + 0.5));
    });
    slot(6, () => {
      t.char('~');
      t.charColor(180, 160, 255);
      t.bezierCurve(-s / 2, s / 3, -s / 4, -s / 2 + Math.sin(a) * s * 0.3, s / 4, s / 2, s / 2, -s / 3);
    });
    slot(7, () => {
      t.char('*');
      t.charColor(255, 255, 255);
      t.cellColor(60, 20, 90);
      t.rect(s * 0.5, s * 0.5);
    });
  });

  return stage.dispose;
};

export default mount;
