// layers.add(glyph, layer, position) inserts mid-stack: later layers draw on top
import type { Mount } from '@/types.ts';
import { GLYPH, PALETTES, shapeFont } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Ring, star and shine are already stacked; the disc goes in at the position you choose. Position 0 is the bottom.' });
  let position = 0;

  const render = () => {
    const font = shapeFont();
    font.palettes.add([...PALETTES[0].colors]);
    const piece = (name: keyof typeof GLYPH, paletteIndex: number) => ({ glyph: font.glyphs.get(GLYPH[name]), paletteIndex });
    font.layers.add(GLYPH.badge, [piece('ring', 1), piece('star', 2), piece('shine', 3)]);
    font.layers.add(GLYPH.badge, piece('disc', 0), position);

    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width * 0.5, stage.height * 0.62);
    font.glyphs.get(GLYPH.badge).getPath(stage.width * 0.32 - size / 2 + 20, 20 + size * 0.8, size, { fill: INK }, font).draw(c);
    c.font = '12px ui-monospace, monospace';
    c.textAlign = 'left';
    const names = font.layers.get(GLYPH.badge)!.map((l) => l.glyph.name);
    const x = stage.width * 0.66;
    for (let i = names.length - 1; i >= 0; i--) {
      const row = names.length - 1 - i;
      c.fillStyle = names[i] === 'disc' ? ACCENT : INK;
      c.fillText(`${i}  ${names[i]}${i === names.length - 1 ? '  (top)' : ''}`, x, 60 + row * 22);
    }
    c.fillStyle = ACCENT;
    c.textAlign = 'center';
    c.fillText(`layers.add(badge, disc, ${position})`, stage.width / 2, stage.height - 16);
  };

  render();
  if (stage.preview) stage.every(1200, (i) => ((position = (i + 1) % 4), render()));
  stage.slider('position', { min: 0, max: 3, step: 1, value: position, onInput: (v) => ((position = v), render()) });
  return stage.dispose;
};

export default mount;
