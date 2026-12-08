// stroke.place: a practice grid of each glyph's advance box, baseline and centre lines
import { expandBox, type TegakiPlugin, TegakiEngine, unionBoxes } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const grid: TegakiPlugin = {
  name: 'practice-grid',
  bounds: ({ strokes, fontSize }) => expandBox(unionBoxes(strokes.map((s) => s.path.bounds())), fontSize * 0.4),
  underlay({ ctx, frame }) {
    const seen = new Set<number>();
    ctx.lineWidth = 1;
    for (const s of frame.strokes) {
      if (seen.has(s.entryIndex)) continue; // one box per glyph, not per stroke
      seen.add(s.entryIndex);
      const { x, y, scale, ascender } = s.place;
      const w = s.glyph.w * scale; // the glyph's advance, in px
      const baseline = y + ascender * scale;
      const bottom = y + (caveat.ascender - caveat.descender) * scale; // descender is negative
      ctx.strokeStyle = '#d9b9b0';
      ctx.setLineDash([]);
      ctx.strokeRect(x, y, w, bottom - y);
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); // the centre cross
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w / 2, bottom);
      ctx.moveTo(x, (y + bottom) / 2);
      ctx.lineTo(x + w, (y + bottom) / 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#c0392b'; // the baseline
      ctx.beginPath();
      ctx.moveTo(x, baseline);
      ctx.lineTo(x + w, baseline);
      ctx.stroke();
    }
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Boxes follow the font’s own advances, so narrow letters get narrow boxes. Red is each glyph’s baseline.' });
  const box = stage.pane({ paper: true });
  box.style.fontSize = stage.preview ? '46px' : '100px';

  stage.own(new TegakiEngine(box, { text: 'grid it', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 1 }, plugins: [grid] }));

  stage.say('place: { x, y, scale, ascender } + glyph.w * scale');
  return stage.dispose;
};

export default mount;
