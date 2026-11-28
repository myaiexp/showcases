// PathText: text runs along a curve, with startOffset and alignment, and slides along it
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'new PathText(path): the letters follow the curve. startOffset is a length along it; alignment picks the part of the letters that sits on it.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  stage.run(() => {
    const { PathText, Path, Color } = paper;
    const curve = new Path({ strokeColor: new Color(1, 1, 1, 0.3), dashArray: [4, 6] });
    curve.add([30, 300], [160, 60], [330, 340], [530, 100]);
    curve.smooth();
    const text = new PathText({ textPath: curve, content: 'Letters ride the curve wherever it bends', fontFamily: 'Lora', fontStyle: 'italic', fontSize: 30, fillColor: new Color('#ffd98a'), startOffset: 0 });
    let manual: number | null = null;
    scope.view.onFrame = (event: { time: number; count: number }) => {
      if (event.count % 2) return;
      text.startOffset = manual ?? (Math.sin(event.time * 0.8) * 0.5 + 0.5) * 80;
    };
    slider(stage, 'startOffset', 0, 200, 1, 0, (v) => (manual = v));
    select(stage, 'alignment', ['baseline', 'ascender', 'descender', 'center'] as const, (v) => (text.alignment = v), 'baseline');
    slider(stage, 'spacing', 0, 20, 1, 0, (v) => (text.spacing = v));
  });
  return stage.dispose;
};

export default mount;
