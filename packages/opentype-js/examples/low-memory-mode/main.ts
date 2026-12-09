// Noto Emoji parsed with { lowMemory: true } and by default: parse time, and glyphs built as text is typed
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const EMOJI = ['😀', '🚀', '🌈', '🐙', '🎸', '🍕', '⚡', '🔥', '🌊', '🦊', '🎲', '🍀'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Low memory mode keeps each glyph as an undecoded stub until text asks for it. Type emoji to build more.' });
  const g = stage.ctx;
  const bytes = await fontFile('Noto Emoji');

  // Time both parses (best of three, so one slow run does not decide it).
  const time = (options?: { lowMemory: boolean }) => {
    let best = Infinity;
    let font = opentype.parse(bytes, options);
    for (let i = 0; i < 3; i++) {
      const t0 = performance.now();
      font = opentype.parse(bytes, options);
      best = Math.min(best, performance.now() - t0);
    }
    return { font, ms: best };
  };
  const full = time();
  const low = time({ lowMemory: true });

  // Glyphs that are built: a function in font.glyphs.glyphs is still only a loader.
  const built = (font: opentype.Font) => Object.values(font.glyphs.glyphs as Record<string, unknown>).filter((v) => typeof v !== 'function').length;

  let text = '';
  function draw() {
    stage.clear();
    // Drawing the text asks the font for exactly the glyphs it needs.
    const size = Math.min(stage.height * 0.3, (stage.width * 0.8) / Math.max(1, low.font.getAdvanceWidth(text || '😀', 1)));
    {
      const p = low.font.getPath(text, (stage.width - low.font.getAdvanceWidth(text, size)) / 2, stage.height * 0.36, size);
      p.fill = INK;
      p.draw(g);
    }

    const bars = [
      { label: 'default', ms: full.ms, loaded: built(full.font), color: INK },
      { label: 'lowMemory', ms: low.ms, loaded: built(low.font), color: ACCENT },
    ];
    const total = full.font.numGlyphs;
    const maxMs = Math.max(full.ms, low.ms);
    g.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    g.textBaseline = 'middle';
    bars.forEach((b, i) => {
      const y = stage.height * (0.56 + i * 0.2);
      const x0 = stage.width * 0.06;
      const w = stage.width * 0.5;
      g.fillStyle = GUIDE;
      g.fillText(b.label, x0, y - 12);
      g.fillStyle = b.color;
      g.fillRect(x0, y - 4, (w * b.ms) / maxMs, 8);
      g.fillText(`${b.ms.toFixed(0)} ms`, x0 + w + 8, y);
      g.fillStyle = INK;
      g.globalAlpha = 0.25;
      g.fillRect(x0 + w + 70, y - 4, 60, 8);
      g.globalAlpha = 1;
      g.fillStyle = b.color;
      g.fillRect(x0 + w + 70, y - 4, (60 * b.loaded) / total, 8);
      g.fillText(`${b.loaded} / ${total}`, x0 + w + 136, y);
    });
  }

  draw();
  if (stage.preview) {
    let n = 0;
    stage.every(500, () => {
      n++;
      text = n % 14 === 0 ? '' : text + EMOJI[n % EMOJI.length];
      draw();
    });
  }
  stage.text('Emoji', { value: text, on: 'input', onChange: (v) => { text = v; draw(); } });
  return stage.dispose;
};

export default mount;
