// tables.head xMin to yMax as the font-wide box drawn around a few glyphs, plus its created and modified dates
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const NAMES: FontName[] = ['Roboto Black', 'Fira Sans', 'Abril Fatface', 'Source Sans Pro', 'Vibur', 'Changa'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'head holds the union of every glyph\'s bounding box, each measured from its own origin: here a few glyphs share one origin.' });
  const g = stage.ctx;
  const fonts = await Promise.all(NAMES.map(async (n) => opentype.parse(await fontFile(n))));
  let current = 0;
  let chars = 'HgQfÅ';

  function draw() {
    stage.clear();
    const font = fonts[current]!;
    const head = font.tables.head as { xMin: number; yMin: number; xMax: number; yMax: number; created: number; modified: number };
    // Fit the font-wide box to the pane.
    const bw = head.xMax - head.xMin;
    const bh = head.yMax - head.yMin;
    const s = Math.min((stage.width - 40) / bw, (stage.height - 70) / bh);
    const ox = (stage.width - bw * s) / 2 - head.xMin * s;
    const oy = 16 + head.yMax * s;

    g.fillStyle = 'rgba(90,209,255,0.08)';
    g.fillRect(ox + head.xMin * s, oy - head.yMax * s, bw * s, bh * s);
    g.strokeStyle = GUIDE;
    g.lineWidth = 2;
    g.strokeRect(ox + head.xMin * s, oy - head.yMax * s, bw * s, bh * s);
    g.lineWidth = 1;

    // Every glyph drawn on the same origin, translucent.
    [...chars].forEach((ch) => {
      const p = font.charToGlyph(ch).getPath(ox, oy, s * font.unitsPerEm);
      p.fill = 'rgba(232,230,227,0.5)';
      p.draw(g);
    });
    g.strokeStyle = ACCENT;
    g.beginPath();
    g.moveTo(ox - 8, oy);
    g.lineTo(ox + 8, oy);
    g.moveTo(ox, oy - 8);
    g.lineTo(ox, oy + 8);
    g.stroke();

    g.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
    g.fillStyle = INK;
    g.fillText(`${font.getEnglishName('fontFamily')}  xMin ${head.xMin}  yMin ${head.yMin}  xMax ${head.xMax}  yMax ${head.yMax}`, 10, stage.height - 26);
    g.fillStyle = GUIDE;
    g.fillText(`created ${new Date(head.created * 1000).toISOString().slice(0, 10)} · modified ${new Date(head.modified * 1000).toISOString().slice(0, 10)}`, 10, stage.height - 10);
  }

  draw();
  stage.every(1900, () => {
    if (!stage.preview) return;
    current = (current + 1) % fonts.length;
    draw();
  });
  stage.select('Font', { options: NAMES.map((n, i) => ({ label: n, value: i })), value: 0, onChange: (v) => { current = v; draw(); } });
  stage.text('Glyphs', { value: chars, onChange: (v) => { chars = v; draw(); } });
  return stage.dispose;
};

export default mount;
