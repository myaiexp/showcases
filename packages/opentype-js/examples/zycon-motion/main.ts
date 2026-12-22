// Zycon's M1 and M2 axes (-1…1) animate its icons: variation: { M1, M2 }
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const ICONS = ['\u{1F55B}', '⌚', '✯', '\u{1F6B4}', '\u{1F31D}', '☀'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'M1 and M2 each move parts of the icons. Drag them, or let the wave run.' });
  const font = opentype.parse(await fontFile('Zycon'));
  let auto = true;
  let m1 = 0;
  let m2 = 0;
  let s1: ReturnType<typeof stage.slider> = null;
  let s2: ReturnType<typeof stage.slider> = null;

  stage.frame((t) => {
    if (auto) {
      m1 = Math.sin(t / 700);
      m2 = Math.sin(t / 1100 + 1);
      s1?.set(m1);
      s2?.set(m2);
    }
    const c = stage.ctx;
    stage.clear();
    const cols = 3;
    const cw = stage.width / cols;
    const ch = (stage.height - 30) / 2;
    const size = Math.min(cw, ch) * 0.8;
    ICONS.forEach((icon, i) => {
      const x = cw * (i % cols) + (cw - font.getAdvanceWidth(icon, size)) / 2;
      const y = ch * (Math.floor(i / cols) + 0.5) + size * 0.33 + 4;
      const path = font.getPath(icon, x, y, size, { variation: { M1: m1, M2: m2 } });
      path.fill = INK;
      path.draw(c);
    });
    c.font = '13px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillStyle = ACCENT;
    c.fillText(`M1 ${m1.toFixed(2)}   M2 ${m2.toFixed(2)}`, stage.width / 2, stage.height - 10);
  });

  s1 = stage.slider('M1', { min: -1, max: 1, step: 0.01, value: 0, onInput: (v) => {
    auto = false;
    m1 = v;
  } });
  s2 = stage.slider('M2', { min: -1, max: 1, step: 0.01, value: 0, onInput: (v) => {
    auto = false;
    m2 = v;
  } });
  stage.toggle('Wave', { checked: true, onChange: (v) => (auto = v) });
  return stage.dispose;
};

export default mount;
