// TextRange: words and letters of a story take their own style, here a highlight that walks the text
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'text.words[i].style = { … } styles one TextRange of the story; text.range(start, end) picks any span.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  stage.run(() => {
    const { AreaText, Color } = paper;
    const text = new AreaText({ textPath: new paper.Path.Rectangle({ rectangle: [50, 60, 460, 280], insert: false }), content: 'Every word is a range of the story, so a style can walk through the sentence one word at a time and leave the others as they were.', fontFamily: 'Lora', fontSize: 32, fillColor: new Color('#cfd6e8'), lineHeight: 1.3 });
    let i = 0;
    const style = (range: paper.TextRange, fill: string, weight: number, italic: boolean): void => {
      range.style.fillColor = new Color(fill);
      range.style.fontWeight = weight;
      range.style.fontStyle = italic ? 'italic' : 'normal';
    };
    const step = (): void => {
      const words = text.words;
      words.forEach((w) => style(w, '#cfd6e8', 400, false));
      style(words[i++ % words.length]!, '#ffd166', 700, false);
      // A span of letters inside the story, picked by index.
      style(text.range(0, 5), '#7cc4ff', 400, true);
    };
    step();
    stage.every(500, step);
  });
  return stage.dispose;
};

export default mount;
