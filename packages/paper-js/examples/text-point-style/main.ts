// PointText: font family, weight, size, tracking, justification and colour per text item
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Three PointText items at one x, each justified differently around it. The bundled fonts are Inter, Lora and Caveat.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  stage.run(() => {
    const { PointText, Path, Color } = paper;
    new Path.Line({ from: [280, 40], to: [280, 360], strokeColor: new Color(1, 1, 1, 0.25), dashArray: [4, 5] });
    const make = (y: number, props: object): paper.PointText => new PointText({ point: [280, y], ...props });
    const left = make(110, { content: 'Inter, left', fontFamily: 'Inter', fontWeight: 700, fontSize: 46, justification: 'left', fillColor: new Color('#7cc4ff') });
    const centre = make(200, { content: 'Lora italic, centre', fontFamily: 'Lora', fontStyle: 'italic', fontSize: 40, justification: 'center', fillColor: new Color('#ffd166') });
    const right = make(300, { content: 'Caveat, right', fontFamily: 'Caveat', fontSize: 58, justification: 'right', fillColor: new Color('#ff8fb1'), strokeColor: new Color('white'), strokeWidth: 0.6 });
    const set = (tracking: number): void => {
      for (const t of [left, centre, right]) t.letterTracking = tracking;
    };
    scope.view.onFrame = (event: { time: number; count: number }) => {
      if (stage.preview && event.count % 2 === 0) set(Math.sin(event.time * 1.5) * 120 + 60);
    };
    slider(stage, 'tracking', -50, 300, 5, 0, set);
  });
  return stage.dispose;
};

export default mount;
