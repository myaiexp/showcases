// The README's <input type=file> route: read files[0] as an ArrayBuffer and parse it into a Font
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const CYCLE: FontName[] = ['Fira Sans', 'Roboto Black', 'Abril Fatface', 'Vibur'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Choose a .ttf, .otf or .woff file from your computer. It is read in the browser and never uploaded.' });
  const g = stage.ctx;
  let font = opentype.parse(await fontFile(CYCLE[0]!));
  let source = `bundled: ${CYCLE[0]}`;
  let error = '';
  let text = 'Open any font';

  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.34, (stage.width * 0.86) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    {
      const p = font.getPath(text, x, stage.height * 0.5, size);
      p.fill = INK;
      p.draw(g);
    }
    g.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    g.textAlign = 'center';
    g.fillStyle = ACCENT;
    g.fillText(font.getEnglishName('fullName') ?? font.getEnglishName('fontFamily') ?? '(no name)', stage.width / 2, stage.height * 0.74);
    g.fillStyle = GUIDE;
    g.fillText(`${source} · ${font.numGlyphs} glyphs · ${font.outlinesFormat}`, stage.width / 2, stage.height * 0.74 + 20);
    if (error) {
      g.fillStyle = '#ff7a7a';
      g.fillText(error, stage.width / 2, stage.height * 0.74 + 42);
    }
    g.textAlign = 'start';
  }

  draw();

  if (stage.preview) {
    let n = 0;
    stage.every(1600, async () => {
      const name = CYCLE[++n % CYCLE.length]!;
      font = opentype.parse(await fontFile(name));
      source = `bundled: ${name}`;
      draw();
    });
  }

  if (stage.bar) {
    // The README's recipe: buffer = input.files[0].arrayBuffer(), then opentype.parse(await buffer).
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.ttf,.otf,.woff,font/*';
    input.addEventListener(
      'change',
      async () => {
        const file = input.files?.[0];
        if (!file) return;
        try {
          font = opentype.parse(await file.arrayBuffer());
          source = file.name;
          error = '';
        } catch (e) {
          error = `${file.name}: ${(e as Error).message}`;
        }
        draw();
      },
      { signal: stage.signal },
    );
    stage.bar.append(input);
  }
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
