// Custom error screen: errors.draw() renders what an error thrown in draw() looks like
import { textmode, type Textmodifier } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// The custom screen: the title and message as one wavy line on a dark red background.
function errorScreen(tm: Textmodifier, cols: number, title: string, message: string): void {
  tm.background(40, 6, 12);
  tm.charColor(255, 150, 150);
  const label = `${title}: ${message}`.split('\n')[0]!.slice(0, cols - 4);
  for (let i = 0; i < label.length; i++) {
    tm.push();
    tm.translate(i - Math.floor(label.length / 2), Math.round(Math.sin(i * 0.5 + tm.secs * 4) * 1.5));
    tm.char(label[i]!);
    tm.point();
    tm.pop();
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'The sketch throws on purpose; the error layer shows the custom screen instead of the default one.',
  });
  let current: Textmodifier | undefined;
  let broken = false;

  const boot = (): void => {
    current?.destroy();
    current?.canvas.remove();
    const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
    current = t;
    broken = false;
    // The callback gets the error's title and message along with the textmodifier and its grid.
    t.setup(() => {
      t.errors.draw(({ textmodifier: tm, grid, errorTitle, errorMessage }) => errorScreen(tm, grid.cols, errorTitle, errorMessage));
    });
    t.draw(() => {
      // Cards never enter the error state: a sketch stuck in it stalls the card page. They show the
      // same renderer called directly every few seconds instead.
      if (stage.preview && Math.floor(t.secs / 2) % 2 === 1) {
        errorScreen(t, t.grid!.cols, 'Error', 'Something went wrong in draw().');
        return;
      }
      t.background(8, 24, 18);
      t.char('#');
      t.charColor(120, 255, 170);
      t.rotateZ(t.frameCount * 2);
      t.rect(t.grid!.rows * 0.6, t.grid!.rows * 0.6);
      // After two seconds (or on the button) draw() fails, and the error layer takes over.
      if (!stage.preview && (broken || t.secs > 2)) throw new Error('Something went wrong in draw().');
    });
  };
  boot();
  stage.button('Break now', { onClick: () => (broken = true) });
  stage.button('Restart', { onClick: boot });

  return stage.dispose;
};

export default mount;
