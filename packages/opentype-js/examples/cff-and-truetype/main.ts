// Fira Sans (cubic C commands) against Roboto Black (quadratic Q): each segment coloured by its command type
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['Curves', 'Bézier', 'Outline', 'Glyph'];
const COLORS: Record<string, string> = { L: INK, C: ACCENT, Q: GUIDE };

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'outlinesFormat tells which family a font is in: CFF writes cubics, TrueType writes quadratics.' });
  const g = stage.ctx;
  const fira = opentype.parse(await fontFile('Fira Sans'));
  const roboto = opentype.parse(await fontFile('Roboto Black'));
  let text = WORDS[0]!;

  function drawRow(font: opentype.Font, top: number, height: number) {
    const size = Math.min(height * (stage.preview ? 0.58 : 0.8), (stage.width * 0.8) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const baseline = top + height * 0.72;
    // getPath gives pixel-space commands. Walk them, stroking each segment in its own colour.
    const { commands } = font.getPath(text, x, baseline, size);
    const count: Record<string, number> = { M: 0, L: 0, C: 0, Q: 0 };
    let cx = 0;
    let cy = 0;
    g.lineWidth = stage.preview ? 1.4 : 2;
    for (const cmd of commands) {
      count[cmd.type] = (count[cmd.type] ?? 0) + 1;
      if (cmd.type === 'Z') continue;
      g.beginPath();
      g.moveTo(cx, cy);
      if (cmd.type === 'M') {
        cx = cmd.x;
        cy = cmd.y;
        continue;
      }
      if (cmd.type === 'L') g.lineTo(cmd.x, cmd.y);
      else if (cmd.type === 'C') g.bezierCurveTo(cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x, cmd.y);
      else g.quadraticCurveTo(cmd.x1, cmd.y1, cmd.x, cmd.y);
      g.strokeStyle = COLORS[cmd.type]!;
      g.stroke();
      cx = cmd.x;
      cy = cmd.y;
    }
    if (stage.preview) {
      // One short line under the word: the outline format and its counts.
      g.font = '9px ui-monospace, monospace';
      g.textBaseline = 'alphabetic';
      g.fillStyle = GUIDE;
      g.fillText(`${font.outlinesFormat}: C ${count.C} · Q ${count.Q} · L ${count.L}`, 10, top + height - 4);
      return;
    }
    g.fillStyle = INK;
    g.font = `13px ui-monospace, monospace`;
    g.textBaseline = 'top';
    g.fillText(`${font.getEnglishName('fontFamily')}: ${font.outlinesFormat}`, 10, top + 6);
    g.fillStyle = ACCENT;
    g.fillText(`C ${count.C}`, 10, top + 6 + (stage.preview ? 14 : 18));
    g.fillStyle = GUIDE;
    g.fillText(`Q ${count.Q}`, stage.preview ? 54 : 64, top + 6 + (stage.preview ? 14 : 18));
    g.fillStyle = INK;
    g.fillText(`L ${count.L}`, stage.preview ? 98 : 118, top + 6 + (stage.preview ? 14 : 18));
  }

  function draw() {
    stage.clear();
    drawRow(fira, 0, stage.height / 2);
    drawRow(roboto, stage.height / 2, stage.height / 2);
  }

  draw();
  let n = 0;
  stage.every(1600, () => {
    if (!stage.preview) return;
    text = WORDS[++n % WORDS.length]!;
    draw();
  });
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
