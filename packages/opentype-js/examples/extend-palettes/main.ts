// palettes.extend adds slots, fillPalette builds the filled array, setColor writes it back
import type { Mount } from '@/types.ts';
import { colorFont, GLYPH } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'extend(2) gives every palette two default (black) slots; fillPalette + setColor give them colours.' });
  let font = colorFont();
  let stepNo = 0;
  let fillHue = 320;
  let note = 'colorFont(): 5 slots';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width / 4.4, stage.height * 0.4);
    font.getPath('ABCD', (stage.width - size * 4) / 2, 28 + size, size).draw(c);
    const colors = font.palettes.get(0)!;
    const cell = Math.min(34, (stage.width - 20) / colors.length);
    const x0 = (stage.width - cell * colors.length) / 2;
    colors.forEach((color, i) => {
      c.fillStyle = color;
      c.strokeStyle = INK;
      c.lineWidth = 1;
      c.fillRect(x0 + i * cell, stage.height - 70, cell - 5, cell - 5);
      if (i >= 5) c.strokeRect(x0 + i * cell, stage.height - 70, cell - 5, cell - 5);
    });
    c.fillStyle = ACCENT;
    c.font = '13px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillText(note, stage.width / 2, stage.height - 14);
  };

  const run = (n: number) => {
    if (n === 0) {
      font = colorFont();
      note = 'colorFont(): 5 slots';
    } else if (n === 1) {
      font.palettes.extend(2);
      note = `extend(2): ${font.palettes.get(0)!.length} slots per palette`;
    } else if (n === 2) {
      // fillPalette returns a new array of raw CPAL values: the palette's colours plus these two.
      const filled = font.palettes.fillPalette(0, [`hsl(${fillHue}, 85%, 60%)`, `hsl(${(fillHue + 60) % 360}, 85%, 60%)`]);
      font.palettes.setColor(0, filled, 0);
      note = 'fillPalette(0, [two colours]) -> setColor(0, filled, 0)';
    } else {
      // Point the badge's star (layer 2) and shine (layer 3) at the new slots.
      font.layers.setPaletteIndex(GLYPH.badge, 2, 5);
      font.layers.setPaletteIndex(GLYPH.badge, 3, 6);
      note = 'layers.setPaletteIndex(badge, 2 and 3, slots 5 and 6)';
    }
    render();
  };

  render();
  if (stage.preview) {
    stage.every(1500, (i) => run((i + 1) % 4));
  }
  stage.slider('Fill hue', { min: 0, max: 359, step: 1, value: fillHue, onInput: (v) => (fillHue = v) });
  stage.button('Next step', { onClick: () => run((stepNo = (stepNo + 1) % 4)) });
  stage.button('Restart', { onClick: () => run((stepNo = 0)) });
  return stage.dispose;
};

export default mount;
