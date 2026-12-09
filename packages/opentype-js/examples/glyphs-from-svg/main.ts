// Letters whose outlines are SVG path strings: Path.fromSVG makes the Path, a Glyph wraps it, a Font sets text
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

// Drawn y-down in a 600 x 700 box, the way an SVG editor would write them.
const SHAPES: Record<string, string> = {
  A: 'M30 700 L260 0 L340 0 L570 700 L480 700 L430 540 L170 540 L120 700 Z M200 460 L400 460 L300 150 Z',
  V: 'M30 0 L120 0 L300 560 L480 0 L570 0 L340 700 L260 700 Z',
  O: 'M300 0 C470 0 560 150 560 350 C560 550 470 700 300 700 C130 700 40 550 40 350 C40 150 130 0 300 0 Z M300 90 C190 90 130 200 130 350 C130 500 190 610 300 610 C410 610 470 500 470 350 C470 200 410 90 300 90 Z',
  U: 'M90 0 L180 0 L180 480 Q180 610 300 610 Q420 610 420 480 L420 0 L510 0 L510 480 Q510 700 300 700 Q90 700 90 480 Z',
  T: 'M30 0 H570 V80 H340 V700 H260 V80 H30 Z',
  L: 'M100 0 h90 v620 h330 v80 H100 Z',
  '*': 'M300 0 L370 240 L600 250 L420 400 L480 640 L300 510 L120 640 L180 400 L0 250 L230 240 Z',
  '♥': 'M300 700 C-100 350 100 -50 300 200 C500 -50 700 350 300 700 Z',
};
const WORDS = ['AVOUT', 'TO*LOVE', 'ULTRA', '♥ OUT'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Letters: A V O U T L, plus * and ♥. The panel shows the SVG string and the commands Path.fromSVG made of it.' });
  const g = stage.ctx;

  const glyphs = [new opentype.Glyph({ name: '.notdef', advanceWidth: 600, path: new opentype.Path(), index: 0 })];
  glyphs.push(new opentype.Glyph({ name: 'space', unicode: 32, advanceWidth: 350, path: new opentype.Path(), index: 1 }));
  for (const [ch, d] of Object.entries(SHAPES)) {
    // flipY with flipYBase 700 turns the y-down drawing into y-up font units on the baseline.
    const path = opentype.Path.fromSVG(d, { flipYBase: 700 });
    glyphs.push(new opentype.Glyph({ name: `shape${glyphs.length}`, unicode: ch.charCodeAt(0), advanceWidth: 640, path, index: glyphs.length }));
  }
  const font = new opentype.Font({ familyName: 'SvgShapes', styleName: 'Regular', unitsPerEm: 1000, ascender: 800, descender: -200, glyphs });
  font.kerningPairs = {};

  const panel = stage.panel();
  let text = WORDS[0]!;
  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.5, (stage.width * 0.86) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const baseline = stage.height * 0.5 + size * 0.35;
    font.getPaths(text, x, baseline, size).forEach((p, i) => {
      p.fill = i % 2 ? ACCENT : INK;
      p.draw(g);
    });
    g.strokeStyle = GUIDE;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(10, baseline);
    g.lineTo(stage.width - 10, baseline);
    g.stroke();
    g.setLineDash([]);
    if (panel) {
      const lines = [...new Set(text)].filter((c) => SHAPES[c]).map((c) => {
        const cmds = font.charToGlyph(c).path.commands;
        return `'${c}'  ${cmds.length} commands (${[...new Set(cmds.map((k) => k.type))].join('')})\n  d = ${SHAPES[c]}`;
      });
      panel.textContent = lines.join('\n');
    }
  }

  draw();
  let n = 0;
  stage.every(1500, () => {
    if (!stage.preview) return;
    text = WORDS[++n % WORDS.length]!;
    draw();
  });
  stage.text('Text', { value: text, onChange: (v) => { text = v.toUpperCase() || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
