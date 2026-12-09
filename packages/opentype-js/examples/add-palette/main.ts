// palettes.add(colors) appends a palette; usePalette then draws with it
import type { Mount } from '@/types.ts';
import { colorFont } from '../../shared/color-font.ts';
import { ACCENT, createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'add() takes the new colours; it returns nothing, so the new palette is the last index of getAll().' });
  let font = colorFont();
  let hue = 200;

  const add = () => {
    if (font.palettes.getAll().length >= 7) font = colorFont();
    // Five colours spread around one hue.
    const colors = [0, 25, 50, 150, 210].map((d, i) => `hsl(${(hue + d) % 360}, ${i === 4 ? 40 : 75}%, ${i === 3 ? 90 : i === 4 ? 14 : 55}%)`);
    font.palettes.add(colors);
    const c = stage.ctx;
    stage.clear();
    const index = font.palettes.getAll().length - 1;
    const size = Math.min(stage.width / 4.4, stage.height * 0.45);
    font.getPath('ABCD', (stage.width - size * 4) / 2, stage.height / 2 - 4 + size * 0.3, size, { usePalette: index }).draw(c);
    const all = font.palettes.getAll();
    all.forEach((palette, i) => {
      palette.forEach((color, col) => {
        c.fillStyle = color;
        c.fillRect(stage.width / 2 - all.length * 17 + i * 34, stage.height - 70 + col * 8, 28, 7);
      });
    });
    c.fillStyle = ACCENT;
    c.font = '14px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillText(stage.preview ? `add([...]) -> usePalette ${index}` : `palettes.add([...])  ->  usePalette: ${index}`, stage.width / 2, stage.height - 10);
  };

  add();
  if (stage.preview) {
    stage.every(1100, () => {
      hue = (hue + 47) % 360;
      add();
    });
  }
  stage.slider('Hue', { min: 0, max: 359, step: 1, value: hue, onInput: (v) => ((hue = v), add()) });
  stage.button('Add palette', { onClick: () => ((hue = (hue + 31) % 360), add()) });
  stage.button('Start over', { onClick: () => ((font = colorFont()), add()) });
  return stage.dispose;
};

export default mount;
