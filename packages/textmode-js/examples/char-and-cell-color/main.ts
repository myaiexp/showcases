// Glyph colour and cell colour: charColor() tints the glyph, cellColor() the cell behind it
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each cell has a glyph colour and a background colour, set independently.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let glyph = '#e8b04a';
  let cell = '#14203a';
  stage.color('Glyph colour', { value: glyph, onInput: (v) => (glyph = v) });
  stage.color('Cell colour', { value: cell, onInput: (v) => (cell = v) });

  t.draw(() => {
    t.background(0);
    const { cols, rows } = t.grid!;
    const w = Math.floor(cols * 0.38);
    const h = Math.floor(rows * 0.6);

    // Hex colour strings are accepted (a full-view picker gives hex too). In a card the colours cycle by themselves.
    t.char('A');
    t.charColor(stage.bar ? glyph : ['#ffb86b', '#7bdff2', '#b8f2a0', '#ff8fb8'][Math.floor(t.secs) % 4]!);
    t.cellColor(stage.bar ? cell : '#14203a');
    t.push();
    t.translate(-cols * 0.22, 0);
    t.rect(w, h);
    t.pop();

    // The same call with numbers: grayscale, RGB and alpha.
    t.char('B');
    t.charColor(255, 120, 80);
    t.cellColor(40);
    t.push();
    t.translate(cols * 0.22, -h * 0.25);
    t.rect(w, h * 0.5);
    t.pop();

    t.charColor(80, 220, 255, 160);
    t.cellColor(255, 60, 120, 120);
    t.push();
    t.translate(cols * 0.22, h * 0.25);
    t.rect(w, h * 0.5);
    t.pop();
  });

  return stage.dispose;
};

export default mount;
