// Text riding an animated wave: PathText follows its path, each letter coloured through a range
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const LINE = 'paths bend and the letters follow them, each one turned to the curve  •  ';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    scene: [560, 400],
    hint: 'Each PathText rides its own wave; startOffset slides the words along it.',
  });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, PathText, Point, Color } = paper;

  void loadFonts().then(() => {
    if (stage.disposed) return;
    stage.run(() => {
      const waves = [0, 1, 2].map((row) => {
        const wave = new Path({ strokeColor: new Color(1, 1, 1, 0.12), strokeWidth: 1 });
        for (let x = -20; x <= 580; x += 40) wave.add(new Point(x, 120 + row * 85));

        const text = new PathText(wave);
        text.content = LINE.repeat(3);
        text.fontFamily = 'Inter';
        text.fontWeight = row === 1 ? 800 : 500;
        text.fontSize = row === 1 ? 30 : 20;
        text.alignment = 'center';
        // A letter-by-letter rainbow: each letter is a TextRange with its own style.
        text.letters.forEach((letter, i) => {
          letter.style.fillColor = new Color({ hue: (i * 9 + row * 60) % 360, saturation: 0.6, brightness: 1 });
        });
        return { wave, text, row };
      });

      let height = 40;
      let alignment: 'baseline' | 'center' | 'ascender' | 'descender' = 'center';
      scope.view.onFrame = (event: { time: number }) => {
        for (const { wave, text, row } of waves) {
          wave.segments.forEach((segment, i) => {
            segment.point.y = 120 + row * 85 + Math.sin(event.time * (1.2 + row * 0.3) + i * 0.7) * height * (row === 1 ? 1.2 : 0.8);
          });
          wave.smooth({ type: 'continuous' });
          // Sliding the start along the path scrolls the words.
          text.startOffset = ((event.time * (40 + row * 25)) % 240) - 240 + (row % 2) * 120;
          text.alignment = alignment;
        }
      };

      slider(stage, 'wave height', 0, 80, 1, height, (v) => (height = v));
      select(stage, 'alignment', ['center', 'baseline', 'ascender', 'descender'] as const, (v) => (alignment = v), alignment);
    });
  });
  return stage.dispose;
};

export default mount;
