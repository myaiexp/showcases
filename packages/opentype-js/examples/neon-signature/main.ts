// A script word written stroke by stroke as SVG, then lit like a neon sign
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const SVG_NS = 'http://www.w3.org/2000/svg';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, {
    svg: true,
    hint: 'One SVG path per glyph from Font.getPaths, each traced with a stroke dash before it lights up.',
  });
  const font = opentype.parse(await fontFile('Vibur'));
  const svg = stage.svg!;
  const group = document.createElementNS(SVG_NS, 'g');
  svg.append(group);

  // A soft glow: the same strokes blurred underneath.
  const defs = document.createElementNS(SVG_NS, 'defs');
  const filter = document.createElementNS(SVG_NS, 'filter');
  filter.id = `otjs-glow-${Math.random().toString(36).slice(2)}`;
  const blur = document.createElementNS(SVG_NS, 'feGaussianBlur');
  blur.setAttribute('stdDeviation', stage.preview ? '2.5' : '4');
  filter.append(blur);
  defs.append(filter);
  svg.append(defs);

  const colors = ['#ff4fd8', '#5ad1ff', '#ffc857', '#7dff9b'];
  let words = ['Neon', 'Glow', 'Night', 'Opentype'];
  let n = 0;

  async function write(word: string, color: string): Promise<void> {
    group.replaceChildren();
    const size = Math.min(stage.height * 0.6, (stage.width * 0.86) / font.getAdvanceWidth(word, 1));
    const x = (stage.width - font.getAdvanceWidth(word, size)) / 2;
    const y = stage.height / 2 + size * 0.3;

    // One Path per glyph, already in pixel space: toPathData needs flipY: false (see traps).
    const strokes = font.getPaths(word, x, y, size).map((path) => {
      const d = path.toPathData({ flipY: false, decimalPlaces: 1 });
      const glow = document.createElementNS(SVG_NS, 'path');
      const line = document.createElementNS(SVG_NS, 'path');
      for (const p of [glow, line]) {
        p.setAttribute('d', d);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', color);
        p.setAttribute('stroke-width', String(Math.max(1.2, size / 60)));
        p.setAttribute('stroke-linejoin', 'round');
      }
      glow.setAttribute('filter', `url(#${filter.id})`);
      group.append(glow, line);
      return [glow, line] as const;
    });

    // Trace each glyph in turn: dash length = outline length, offset from full to zero.
    for (const pair of strokes) {
      const len = pair[1].getTotalLength() || 1;
      const anims = pair.map((p) =>
        p.animate([{ strokeDasharray: `${len}`, strokeDashoffset: `${len}` }, { strokeDasharray: `${len}`, strokeDashoffset: '0' }], {
          duration: 380,
          fill: 'forwards',
          easing: 'ease-in-out',
        }),
      );
      stage.onDispose(() => anims.forEach((a) => a.cancel()));
      await stage.wait(300);
    }
    // Then the sign flickers on: the letters fill in.
    await stage.wait(250);
    for (const opacity of ['0.15', '0', '0.3', '0.85']) {
      for (const [, line] of strokes) {
        line.setAttribute('fill', color);
        line.setAttribute('fill-opacity', opacity);
      }
      await stage.wait(90);
    }
  }

  stage.play(async () => {
    for (;;) {
      await write(words[n % words.length]!, colors[n % colors.length]!);
      n++;
      await stage.wait(1800);
    }
  });

  stage.text('Words', {
    value: words.join(' '),
    on: 'enter',
    onChange: (v) => {
      const list = v.split(/\s+/).filter(Boolean);
      if (list.length) words = list;
    },
  });
  return stage.dispose;
};

export default mount;
