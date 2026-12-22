// getNumCells for resolutions 0 to 30 as a log-scale bar chart
import { getNumCells } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Bars are log-scale: every step is four times more cells, so the bars grow in a straight line.' });
  const dpr = stage.preview ? 1 : 2;
  const canvas = document.createElement('canvas');
  canvas.width = stage.width * dpr;
  canvas.height = stage.height * dpr;
  canvas.style.cssText = `display:block;width:${stage.width}px;height:${stage.height}px`;
  stage.root.append(canvas);
  const g = canvas.getContext('2d')!;
  g.scale(dpr, dpr);

  // BigInt arguments return exact counts, which matters above 2^53 (resolution 28 and finer).
  const cells = Array.from({ length: 31 }, (_, r) => getNumCells(BigInt(r)));
  const logs = cells.map((n) => Math.log10(Number(n)));
  const maxLog = logs[30]!;

  let selected = 3;
  let grown = 0; // how many bars are visible, fractional while the last one grows

  const draw = (): void => {
    const { width: w, height: h } = stage;
    g.clearRect(0, 0, w, h);
    const top = 6;
    const rowH = (h - top - 4) / 31;
    const left = 26;
    const barMax = w - left - (stage.preview ? 90 : 170);
    g.font = `${Math.min(11, Math.max(7, rowH - 2))}px ui-monospace, monospace`;
    g.textBaseline = 'middle';
    for (let r = 0; r < 31; r++) {
      const y = top + r * rowH;
      const vis = Math.max(0, Math.min(1, grown - r));
      const hot = r === selected;
      g.fillStyle = hot ? '#fff' : '#8a9bb0';
      g.textAlign = 'right';
      g.fillText(String(r), left - 6, y + rowH / 2);
      const len = Math.max(1, (logs[r]! / maxLog) * barMax) * vis;
      g.fillStyle = hot ? '#f2c14e' : `hsl(${210 - (r / 30) * 150}, 65%, ${r < 4 ? 62 : 50}%)`;
      g.fillRect(left, y + 1, len, Math.max(2, rowH - 2));
      if (vis > 0.95 && (hot || (!stage.preview && rowH > 10) || r < 4)) {
        g.fillStyle = hot ? '#fff' : '#b8c4d4';
        g.textAlign = 'left';
        g.fillText(cells[r]!.toLocaleString('en-US'), left + len + 6, y + rowH / 2);
      }
    }
    stage.say(`getNumCells(${selected}) = ${cells[selected]!.toLocaleString('en-US')}`);
    stage.info(
      `getNumCells(0..3) → ${[0, 1, 2, 3].map((r) => getNumCells(r)).join(', ')}   (the docs' 12, 60, 240, 960)\n` +
        `getNumCells(${selected}) = ${cells[selected]}   ×4 per level: ${selected > 1 ? cells[selected]! / cells[selected - 1]! : 5n}\n` +
        `getNumCells(30n) = ${cells[30]} (exact with a BigInt argument)`,
    );
  };

  stage.slider('Resolution', { min: 0, max: 30, step: 1, value: selected, onInput: (v) => {
    selected = v;
    grown = 31;
    draw();
  } });
  stage.frame((_t, dt) => {
    // Bars fill in from resolution 0, then the highlight sweeps up and down (cards) or stays put (full view).
    grown = Math.min(31, grown + dt * 14);
    if (stage.preview && grown >= 31) selected = Math.floor((_t / 450) % 31);
    draw();
  });
  return stage.dispose;
};

export default mount;
