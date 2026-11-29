// cm.cssFont: named font options in, a context.font string out
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const OPTIONS: Parameters<typeof cm.cssFont>[0][] = [
  { fontSize: 40, fontFamily: 'Georgia, serif' },
  { fontStyle: 'italic', fontWeight: 700, fontSize: 40, fontFamily: 'system-ui, sans-serif' },
  { fontSize: 36, fontFamily: 'monospace', fontWeight: 'bold' },
  { fontVariant: 'small-caps', fontSize: 40, fontFamily: 'Georgia, serif' },
  { fontSize: '2rem', fontFamily: 'sans-serif', fontWeight: 300 },
  { fontStyle: 'italic', fontSize: 44, fontFamily: 'cursive, serif' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const { width, height } = stage;
  const context = cm.context2d({ width, height, dpr: stage.dpi });
  stage.show(context.canvas);

  let n = 0;
  const draw = (): void => {
    const options = OPTIONS[n % OPTIONS.length]!;
    const font = cm.cssFont(options);
    context.clearRect(0, 0, width, height);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = `hsl(${(n * 55 + 170) % 360}, 80%, 70%)`;
    context.font = font; // the string cssFont built
    context.fillText('Hello Canvas!', width / 2, height * 0.42);
    context.fillStyle = '#9aa4b2';
    context.font = cm.cssFont({ fontSize: stage.preview ? 10 : 13, fontFamily: 'monospace' });
    if (!stage.preview) context.fillText(`cssFont(${JSON.stringify(options)})`, width / 2, height * 0.72);
    context.fillText(`→ "${font}"`, width / 2, height * 0.72 + (stage.preview ? 0 : 24));
  };
  draw();
  stage.every(1800, () => {
    n++;
    draw();
  });

  return stage.dispose;
};

export default mount;
