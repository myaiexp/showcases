// features { liga: false } against the default: Fira Sans's fi and fl ligatures switched off and on
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['office fifty flight', 'shuffle & affluent', 'first flame', 'fifth floor'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'features turns tags on by name and leaves out the rest: { liga: true } alone would drop rlig too.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Fira Sans'));
  let text = WORDS[0]!;
  let liga = false;
  let rlig = true;

  function draw() {
    stage.clear();
    const features = { liga, rlig };
    const size = Math.min(stage.height * 0.22, (stage.width * 0.9) / font.getAdvanceWidth(text, 1, { features: { liga: false, rlig: true } }));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    // Row one: the default options. Row two: the same call with its own features.
    const on = font.getPath(text, x, stage.height * 0.3, size);
    const off = font.getPath(text, x, stage.height * 0.68, size, { features });
    on.fill = INK;
    off.fill = ACCENT;
    on.draw(g);
    off.draw(g);
    g.font = `${stage.preview ? 11 : 12}px ui-monospace, monospace`;
    g.fillStyle = GUIDE;
    g.fillText(`default: ${font.stringToGlyphs(text).length} glyphs`, 12, stage.height * 0.3 - size * 0.85);
    g.fillText(`features { liga: ${liga}, rlig: ${rlig} }: ${font.stringToGlyphs(text, { features }).length} glyphs`, 12, stage.height * 0.68 - size * 0.85);
  }

  draw();
  let n = 0;
  stage.every(1500, () => {
    if (!stage.preview) return;
    n++;
    text = WORDS[n % WORDS.length]!;
    liga = n % 2 === 0;
    draw();
  });
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  stage.toggle('liga', { checked: liga, onChange: (v) => { liga = v; draw(); } });
  stage.toggle('rlig', { checked: rlig, onChange: (v) => { rlig = v; draw(); } });
  return stage.dispose;
};

export default mount;
