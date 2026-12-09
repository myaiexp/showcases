// layers.add stacks plain pieces into one colour glyph, a layer per call
import type { Mount } from '@/types.ts';
import { GLYPH, PALETTES, shapeFont } from '../../shared/color-font.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const PIECES = [
  { piece: 'disc', slot: 0 },
  { piece: 'ring', slot: 1 },
  { piece: 'star', slot: 2 },
  { piece: 'shine', slot: 3 },
] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The font starts with shapes only. Each press adds one more layer to the badge glyph (the letter A).' });
  let font = shapeFont();
  let added = 0;

  const fresh = () => {
    font = shapeFont();
    // layers.get ignores a COLR table that has no CPAL, so the palette has to exist first.
    font.palettes.add([...PALETTES[0].colors]);
    added = 0;
  };
  const addNext = () => {
    if (added >= PIECES.length) return fresh();
    const { piece, slot } = PIECES[added]!;
    font.layers.add(GLYPH.badge, { glyph: font.glyphs.get(GLYPH[piece]), paletteIndex: slot });
    added++;
  };

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width * 0.5, stage.height * 0.62);
    // The badge glyph itself: its layers come from COLR, drawn with the font's palette.
    font.glyphs.get(GLYPH.badge).getPath(stage.width / 2 - size / 2, 20 + size * 0.8, size, { fill: INK }, font).draw(c);
    const small = Math.min(46, stage.width / 6);
    PIECES.forEach(({ piece }, i) => {
      const x = stage.width / 2 + (i - 2) * small * 1.5;
      const on = i < added;
      font.glyphs.get(GLYPH[piece]).getPath(x, stage.height - 40, small, { fill: on ? ACCENT : '#3a4050' }, font).draw(c);
    });
    c.fillStyle = INK;
    c.font = '13px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillText(`layers: ${font.layers.get(GLYPH.badge)!.length}`, stage.width / 2, stage.height - 12);
  };

  fresh();
  render();
  if (stage.preview) {
    stage.every(900, () => (addNext(), render()));
  }
  stage.button('Add next layer', { onClick: () => (addNext(), render()) });
  stage.button('Start over', { onClick: () => (fresh(), render()) });
  return stage.dispose;
};

export default mount;
