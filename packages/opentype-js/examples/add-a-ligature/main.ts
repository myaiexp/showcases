// substitution.add('liga', { sub: [ids], by: id }) adds a ligature that getPath then applies
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const PAIRS: { sub: string; by: string }[] = [
  { sub: 'ae', by: 'æ' },
  { sub: 'oe', by: 'œ' },
  { sub: 'ss', by: 'ß' },
  { sub: 'th', by: 'þ' },
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each button adds one ligature to the font’s liga feature; then the text is simply drawn with Font.getPath.' });
  const bytes = await fontFile('Fira Sans');
  let font = opentype.parse(bytes);
  const panel = stage.panel();
  let text = 'aesthetic oeuvre thin';
  let added: string[] = [];
  let ligaOn = true;

  const add = (pair: { sub: string; by: string }) => {
    const id = (ch: string) => font.charToGlyphIndex(ch);
    font.substitution.add('liga', { sub: [...pair.sub].map(id), by: id(pair.by) });
    added.push(`${pair.sub} -> ${pair.by}`);
  };
  const reset = () => {
    font = opentype.parse(bytes);
    added = [];
  };

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.height * 0.3, (stage.width - 30) / Math.max(font.getAdvanceWidth(text, 1), 0.1));
    const options = { features: { liga: ligaOn } };
    const x = (stage.width - font.getAdvanceWidth(text, size, options)) / 2;
    const path = font.getPath(text, x, stage.height * 0.5, size, options);
    path.fill = INK;
    path.draw(c);
    c.fillStyle = ACCENT;
    c.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillText(added.length ? `added: ${added.join('   ')}` : 'liga: only the font’s own f-ligatures', stage.width / 2, stage.height * 0.5 + size * 0.9);
    if (panel) {
      panel.textContent = `getLigatures('liga'):\n${font.substitution.getLigatures('liga').map((l) => `${(l.sub as number[]).join('+')} -> ${l.by}`).join('\n')}`;
    }
  };

  render();
  if (stage.preview) {
    stage.every(1500, (i) => {
      const k = i % 6;
      if (k === 5) reset();
      else if (k < PAIRS.length) add(PAIRS[k]!);
      render();
    });
  }
  stage.text('Text', { value: text, onChange: (v) => ((text = v || ' '), render()) });
  for (const pair of PAIRS) stage.button(`${pair.sub} → ${pair.by}`, { onClick: () => (add(pair), render()) });
  stage.button('Reset font', { onClick: () => (reset(), render()) });
  stage.toggle('liga', { checked: ligaOn, onChange: (v) => ((ligaOn = v), render()) });
  return stage.dispose;
};

export default mount;
