// palettes.deleteColor(i, replacement) removes a slot and re-points the layers that used it
import type { Mount } from '@/types.ts';
import { colorFont } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Layers on the deleted slot take the replacement colour; layers after it move down one slot.' });
  let font = colorFont();
  let del = 1;
  let rep = 0;
  let note = 'deleteColor(…)';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width / 4.4, stage.height * 0.42);
    font.getPath('ABCD', (stage.width - size * 4) / 2, 30 + size, size).draw(c);
    // Row of the first palette's slots, and the paletteIndex of each badge layer.
    const colors = font.palettes.get(0)!;
    const cell = Math.min(40, (stage.width - 40) / 6);
    const x0 = (stage.width - cell * colors.length) / 2;
    colors.forEach((color, i) => {
      c.fillStyle = color;
      c.fillRect(x0 + i * cell, stage.height - 74, cell - 6, cell - 6);
      c.fillStyle = INK;
      c.font = '11px ui-monospace, monospace';
      c.textAlign = 'center';
      c.fillText(String(i), x0 + i * cell + (cell - 6) / 2, stage.height - 74 + cell + 6);
    });
    c.fillStyle = ACCENT;
    c.font = '13px ui-monospace, monospace';
    c.fillText(stage.preview ? note : `${note}   badge layers use slots [${font.layers.get(2)!.map((l) => l.paletteIndex)}]`, stage.width / 2, stage.height - 12);
  };

  const apply = (d: number, r: number) => {
    const cpal = font.palettes.cpal();
    const n = cpal ? cpal.numPaletteEntries : 0;
    if (n < 2 || d >= n || r >= n || d === r) return;
    font.palettes.deleteColor(d, r);
    note = `deleteColor(${d}, ${r})`;
  };

  render();
  if (stage.preview) {
    const steps: [number, number][] = [[1, 0], [0, 1], [2, 0]];
    stage.every(1600, (i) => {
      const k = i % 4;
      if (k === 3) {
        font = colorFont();
        note = 'colorFont()';
      } else apply(...steps[k]!);
      render();
    });
  }
  stage.slider('colorIndex', { min: 0, max: 4, step: 1, value: del, onInput: (v) => (del = v) });
  stage.slider('replacementIndex', { min: 0, max: 4, step: 1, value: rep, onInput: (v) => (rep = v) });
  stage.button('deleteColor', { onClick: () => (apply(del, rep), render()) });
  stage.button('Restore', { onClick: () => {
    font = colorFont();
    note = 'colorFont()';
    render();
  } });
  return stage.dispose;
};

export default mount;
