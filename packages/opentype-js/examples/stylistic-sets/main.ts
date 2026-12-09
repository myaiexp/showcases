// getFeature('ss01'…'ss07') returns single substitutions; swapped glyphs are drawn by hand
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const LINES = ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', 'abcdefghijklm', 'nopqrstuvwxyz', '0123456789@&'];
const SETS = ['none', 'ss01', 'ss02', 'ss03', 'ss04', 'ss05', 'ss06', 'ss07'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Amber glyphs are the ones the chosen stylistic set replaces. A set can also reach letters beyond A-Z, such as accents.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  let set = 'ss01';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const subs = set === 'none' ? [] : font.substitution.getFeature(set) ?? [];
    const map = new Map(subs.map((s) => [s.sub as number, s.by as number]));
    const size = Math.min((stage.height - 40) / LINES.length / 1.1, (stage.width - 20) / 13 / 0.64);
    const scale = size / font.unitsPerEm;
    LINES.forEach((line, r) => {
      const ids = [...line].map((ch) => font.charToGlyphIndex(ch));
      const width = ids.reduce((sum, id) => sum + font.glyphs.get(map.get(id) ?? id).advanceWidth * scale, 0);
      let x = (stage.width - width) / 2;
      const y = 12 + size * 0.85 + r * size * 1.1;
      ids.forEach((id) => {
        const by = map.get(id);
        const g = font.glyphs.get(by ?? id);
        g.draw(c, x, y, size, { fill: by === undefined ? INK : ACCENT });
        x += g.advanceWidth * scale;
      });
    });
    c.fillStyle = ACCENT;
    c.font = '12px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillText(set === 'none' ? 'no feature' : `getFeature('${set}'): ${subs.length} substitution${subs.length === 1 ? '' : 's'}`, stage.width / 2, stage.height - 10);
  };

  render();
  if (stage.preview) stage.every(1400, (i) => ((set = SETS[(i + 1) % SETS.length]!), render()));
  stage.select('Set', { options: SETS.map((s) => ({ value: s, label: s })), value: set, onChange: (v) => ((set = v), render()) });
  return stage.dispose;
};

export default mount;
