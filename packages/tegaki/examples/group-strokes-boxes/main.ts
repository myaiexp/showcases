// groupStrokes: the strokes gathered into the whole text, lines or words, each group boxed
import { groupStrokes, type StrokeGroupBy, type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const boxes = (by: StrokeGroupBy): TegakiPlugin => ({
  name: 'group-boxes',
  overlay({ ctx, frame, fontSize }) {
    // Each group: its strokes' indices, the box its ink covers, its first baseline and its left and right ends.
    groupStrokes(frame.strokes, by, fontSize).forEach((group, i) => {
      const hue = (i * 70 + 200) % 360;
      ctx.strokeStyle = ctx.fillStyle = `hsl(${hue} 85% 65%)`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      const { minX, minY, maxX, maxY } = group.ink;
      ctx.strokeRect(minX - 3, minY - 3, maxX - minX + 6, maxY - minY + 6);
      ctx.setLineDash([]);
      ctx.beginPath(); // the baseline, from where the group's advances start to where they end
      ctx.moveTo(group.left, group.baseline);
      ctx.lineTo(group.right, group.baseline);
      ctx.stroke();
      ctx.font = '11px ui-monospace, monospace';
      ctx.fillText(`${i + 1}`, minX, minY - 7);
    });
  },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Words split where the text leaves a gap; lines are glyphs on one baseline. The groups are only where things are, not when they are drawn.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '34px' : '72px';

  let by: StrokeGroupBy = 'words';
  const engine = stage.own(
    new TegakiEngine(box, { text: 'two words\nand a line', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 1.5 }, plugins: [boxes(by)] }),
  );
  const use = (next: StrokeGroupBy): void => {
    by = next;
    engine.update({ plugins: [boxes(by)] });
    stage.say(`groupStrokes(frame.strokes, '${by}', fontSize)`);
  };
  use('words');

  stage.select<StrokeGroupBy>('by', { options: (['words', 'lines', 'text'] as const).map((value) => ({ value, label: value })), value: by, onChange: use });
  if (stage.preview) stage.every(2800, (i) => use((['lines', 'text', 'words'] as const)[i % 3]!));

  return stage.dispose;
};

export default mount;
