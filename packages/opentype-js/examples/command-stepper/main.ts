// A glyph's raw path commands played one by one: the outline grows and the current command is listed
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const LETTERS = ['a', 'R', 'g', 'S'];
const COLOR: Record<string, string> = { M: INK, L: INK, C: ACCENT, Q: GUIDE, Z: '#ff7a7a' };

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'glyph.path.commands is the raw outline in font units, y up. Z closes a contour; Fira Sans draws its curves with C.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Fira Sans'));
  let letter = LETTERS[0]!;
  let step = 0;
  let playing = true;

  function draw() {
    stage.clear();
    const glyph = font.charToGlyph(letter);
    const cmds = glyph.path.commands;
    const size = Math.min(stage.height * 0.8, 300);
    const s = size / font.unitsPerEm;
    const ox = stage.preview ? stage.width * 0.28 : stage.width * 0.3;
    const oy = stage.height * 0.5 + size * 0.28;
    const px = (x: number) => ox - (glyph.advanceWidth * s) / 2 + x * s;
    const py = (y: number) => oy - y * s;
    const n = Math.min(step, cmds.length);

    g.lineWidth = 2;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < n; i++) {
      const c = cmds[i]!;
      g.strokeStyle = COLOR[c.type]!;
      g.globalAlpha = i === n - 1 ? 1 : 0.7;
      g.beginPath();
      if (c.type === 'M') {
        cx = c.x;
        cy = c.y;
        g.fillStyle = INK;
        g.arc(px(c.x), py(c.y), 3, 0, Math.PI * 2);
        g.fill();
        continue;
      }
      g.moveTo(px(cx), py(cy));
      if (c.type === 'L') g.lineTo(px(c.x), py(c.y));
      else if (c.type === 'C') g.bezierCurveTo(px(c.x1), py(c.y1), px(c.x2), py(c.y2), px(c.x), py(c.y));
      else if (c.type === 'Q') g.quadraticCurveTo(px(c.x1), py(c.y1), px(c.x), py(c.y));
      else {
        // Z: draw back to this contour's start
        let k = i;
        while (k > 0 && cmds[k]!.type !== 'M') k--;
        const m = cmds[k]!;
        if (m.type === 'M') g.lineTo(px(m.x), py(m.y));
      }
      g.stroke();
      if (c.type !== 'Z') {
        cx = c.x;
        cy = c.y;
      }
    }
    g.globalAlpha = 1;
    g.lineWidth = 1;
    const cur = cmds[n - 1];
    if (cur && cur.type !== 'Z') {
      g.fillStyle = ACCENT;
      g.beginPath();
      g.arc(px(cur.x), py(cur.y), 5, 0, Math.PI * 2);
      g.fill();
    }

    // The command list: the last few commands, newest brightest.
    g.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
    g.textBaseline = 'top';
    const lh = stage.preview ? 13 : 17;
    const rows = Math.floor((stage.height - 30) / lh);
    const from = Math.max(0, n - rows);
    const left = stage.width * (stage.preview ? 0.52 : 0.58);
    for (let i = from; i < n; i++) {
      const c = cmds[i]!;
      const nums = Object.entries(c).filter(([k]) => k !== 'type').map(([, v]) => Math.round(v as number)).join(' ');
      g.fillStyle = COLOR[c.type]!;
      g.globalAlpha = 0.35 + 0.65 * ((i - from + 1) / (n - from));
      g.fillText(`${String(i).padStart(2)} ${c.type} ${nums}`, left, 10 + (i - from) * lh);
    }
    g.globalAlpha = 1;
    g.fillStyle = GUIDE;
    g.fillText(`'${letter}': ${n} / ${cmds.length} commands`, 10, stage.height - 20);
    g.textBaseline = 'alphabetic';
  }

  draw();
  let hold = 0;
  stage.every(stage.preview ? 90 : 140, () => {
    if (!playing) return;
    const total = font.charToGlyph(letter).path.commands.length;
    if (step < total) step++;
    else if (++hold > 8) {
      hold = 0;
      step = 0;
      if (stage.preview) letter = LETTERS[(LETTERS.indexOf(letter) + 1) % LETTERS.length]!;
    }
    draw();
  });
  stage.select('Letter', { options: LETTERS.map((l) => ({ label: l, value: l })), value: letter, onChange: (v) => { letter = v; step = 0; draw(); } });
  stage.toggle('Play', { checked: true, onChange: (v) => { playing = v; } });
  stage.slider('Step', { min: 0, max: 60, step: 1, value: 0, onInput: (v) => { playing = false; step = v; draw(); } });
  return stage.dispose;
};

export default mount;
