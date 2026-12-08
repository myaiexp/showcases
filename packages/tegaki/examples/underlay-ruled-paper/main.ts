// An underlay plugin: practice-paper guide lines under every line, with bounds reserving room for them
import { expandBox, groupStrokes, type TegakiPlugin, TegakiEngine, unionBoxes } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const ruled: TegakiPlugin = {
  name: 'ruled-paper',
  // Without this the canvas stops a little past the ink and the guides would be cut off.
  bounds: ({ strokes, fontSize }) => expandBox(unionBoxes(strokes.map((s) => s.path.bounds())), fontSize * 0.5),
  underlay({ ctx, frame, fontSize }) {
    const box = unionBoxes(frame.strokes.map((s) => s.path.bounds()));
    if (!box) return;
    const [left, right] = [box.minX - fontSize * 0.2, box.maxX + fontSize * 0.4];
    ctx.lineWidth = 1;
    for (const line of groupStrokes(frame.strokes, 'lines', fontSize)) {
      const guides = [
        { y: line.baseline - fontSize * 0.7, color: '#c9d4ea', dash: [4, 4] },
        { y: line.baseline - fontSize * 0.33, color: '#c9d4ea', dash: [4, 4] },
        { y: line.baseline, color: '#6f93e6', dash: [] },
      ];
      for (const g of guides) {
        ctx.strokeStyle = g.color;
        ctx.setLineDash(g.dash);
        ctx.beginPath();
        ctx.moveTo(left, g.y);
        ctx.lineTo(right, g.y);
        ctx.stroke();
      }
    }
    // The margin line.
    ctx.setLineDash([]);
    ctx.strokeStyle = '#e8838a';
    ctx.beginPath();
    ctx.moveTo(left, box.minY - fontSize * 0.2);
    ctx.lineTo(left, box.maxY + fontSize * 0.2);
    ctx.stroke();
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Guides come from groupStrokes(frame.strokes, "lines"): one baseline per line, whatever the font size.' });
  const box = stage.pane({ paper: true });
  box.style.fontSize = stage.preview ? '44px' : '92px';

  stage.own(
    new TegakiEngine(box, {
      text: 'ruled\npaper',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 1 },
      plugins: [ruled],
    }),
  );

  stage.say('underlay({ ctx, frame, fontSize }) + bounds()');
  return stage.dispose;
};

export default mount;
