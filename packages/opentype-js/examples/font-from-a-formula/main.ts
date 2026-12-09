// A new web font made in the page: Roboto's outlines bent by a formula, saved, typed in
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { editableText } from './text-box.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, {
    height: 300,
    hint: 'Every change rebuilds a 96-glyph OpenType font with toArrayBuffer and hands it to the browser as a FontFace. The text is plain, editable HTML.',
  });
  const roboto = opentype.parse(await fontFile('Roboto Black'));
  const family = `otjs-formula-${Math.random().toString(36).slice(2)}`;
  const box = editableText(stage.pane, family, stage.preview ? 'Wobbly' : 'Type here: a font made by a formula.', stage.preview);

  let slant = 0.2;
  let wave = 110;
  let phase = 0;

  // Moves one point of an outline (font units, y up).
  const bend = (x: number, y: number): [number, number] => [x + slant * y + wave * Math.sin(y / 180 + phase), y];

  function build(): ArrayBuffer {
    const glyphs = [new opentype.Glyph({ name: '.notdef', index: 0, advanceWidth: 600, path: new opentype.Path() })];
    for (let code = 32; code < 127; code++) {
      const source = roboto.charToGlyph(String.fromCharCode(code));
      // Copy every command of the original outline through the formula.
      const path = new opentype.Path();
      for (const cmd of source.path.commands) {
        if (cmd.type === 'Z') path.close();
        else if (cmd.type === 'M') path.moveTo(...bend(cmd.x, cmd.y));
        else if (cmd.type === 'L') path.lineTo(...bend(cmd.x, cmd.y));
        else if (cmd.type === 'Q') path.quadTo(...bend(cmd.x1, cmd.y1), ...bend(cmd.x, cmd.y));
        else path.curveTo(...bend(cmd.x1, cmd.y1), ...bend(cmd.x2, cmd.y2), ...bend(cmd.x, cmd.y));
      }
      glyphs.push(
        new opentype.Glyph({
          name: source.name ?? `uni${code.toString(16).toUpperCase().padStart(4, '0')}`,
          unicode: code,
          index: glyphs.length,
          advanceWidth: source.advanceWidth,
          path,
        }),
      );
    }
    const font = new opentype.Font({
      familyName: 'OTJS Formula',
      styleName: 'Regular',
      unitsPerEm: roboto.unitsPerEm,
      ascender: roboto.ascender,
      descender: roboto.descender,
      glyphs,
    });
    return font.toArrayBuffer();
  }

  // Swap the page's FontFace for the new bytes; the old one is removed once the new one loads.
  // A change that arrives mid-build runs one more build after it, so the last value wins.
  let face: FontFace | null = null;
  let building = false;
  let again = false;
  async function apply(): Promise<void> {
    if (building) {
      again = true;
      return;
    }
    building = true;
    try {
      do {
        again = false;
        const next = new FontFace(family, build());
        await next.load();
        if (stage.disposed) return;
        document.fonts.add(next);
        if (face) document.fonts.delete(face);
        face = next;
      } while (again);
    } finally {
      building = false;
    }
  }
  stage.onDispose(() => {
    if (face) document.fonts.delete(face);
  });
  await apply();

  if (stage.preview) {
    stage.every(700, (i) => {
      phase = i * 0.6;
      wave = 120 + 60 * Math.sin(i / 3);
      void apply();
    });
  }
  stage.slider('Slant', { min: -0.5, max: 0.5, step: 0.05, value: slant, onInput: (v) => { slant = v; void apply(); } });
  stage.slider('Wave', { min: 0, max: 260, step: 5, value: wave, onInput: (v) => { wave = v; void apply(); } });
  stage.slider('Phase', { min: 0, max: 6.28, step: 0.1, value: phase, onInput: (v) => { phase = v; void apply(); } });
  return stage.dispose;
};

export default mount;
