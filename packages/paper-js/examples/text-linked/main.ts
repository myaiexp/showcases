// TextItem: link() chains area texts into one story that flows from frame to frame
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT =
  'When a frame is full the story carries on in the next one. Linked text items share a single story, so editing the content of any of them rewrites the whole flow, and resizing a frame moves the break to a different word. This is how a long article gets threaded through columns, boxes and sidebars of any shape.';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'first.link(second); second.link(third). Click the button to resize the middle frame and watch the break move.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  stage.run(() => {
    const { AreaText, Path, Color } = paper;
    const rects: paper.Rectangle[] = [new paper.Rectangle(30, 40, 160, 320), new paper.Rectangle(210, 40, 160, 150), new paper.Rectangle(390, 40, 140, 320)];
    const frames = rects.map((r, i) => {
      new Path.Rectangle({ rectangle: r, radius: 8, strokeColor: new Color({ hue: 190 + i * 50, saturation: 0.6, brightness: 1 }) });
      return new AreaText({ textPath: new paper.Path.Rectangle({ rectangle: r, insert: false }), content: i ? '' : TEXT, fontFamily: 'Lora', fontSize: 16, fillColor: new Color('#e6eaf5'), inset: 8 });
    });
    frames[0]!.link(frames[1]!);
    frames[1]!.link(frames[2]!);
    let tall = false;
    const toggle = (): void => {
      tall = !tall;
      frames[1]!.textPath.scale(1, tall ? 2.1 : 1 / 2.1, new paper.Point(290, 40));
    };
    button(stage, 'resize middle frame', toggle);
    stage.every(1800, toggle);
  });
  return stage.dispose;
};

export default mount;
