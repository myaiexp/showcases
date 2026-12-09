// Particles that settle on the outlines of words, then fly to the next word
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { contours, resample, type Pt } from '../../shared/flatten.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every particle has a home on the outline Font.getPath gives for the current word.' });
  const font = opentype.parse(await fontFile('Abril Fatface'));
  const count = stage.preview ? 900 : 1800;

  // The word's outline as pixel-space path commands, centred in the pane, then spread into
  // `count` points along its contours.
  function targets(word: string): Pt[] {
    const size = Math.min(stage.height * 0.55, (stage.width * 0.86) / font.getAdvanceWidth(word, 1));
    const x = (stage.width - font.getAdvanceWidth(word, size)) / 2;
    const y = stage.height / 2 + size * 0.3;
    const path = font.getPath(word, x, y, size);
    return resample(contours(path.commands), count);
  }

  let words = ['Glyphs', 'Curves', 'Points', 'Paths'];
  let w = 0;
  let homes = targets(words[0]!);
  const pos: Pt[] = homes.map(() => [Math.random() * stage.width, Math.random() * stage.height]);
  const vel: Pt[] = homes.map(() => [0, 0]);
  const colors = homes.map((_, i) => (i % 9 === 0 ? ACCENT : i % 5 === 0 ? GUIDE : INK));

  stage.every(2600, () => {
    w = (w + 1) % words.length;
    homes = targets(words[w]!);
    // A kick outwards so the change reads as a burst, not a slide.
    for (const v of vel) {
      v[0] += (Math.random() - 0.5) * 14;
      v[1] += (Math.random() - 0.5) * 14;
    }
  });

  stage.frame((t) => {
    const c = stage.ctx;
    c.fillStyle = 'rgba(18, 21, 27, 0.35)';
    c.fillRect(0, 0, stage.width, stage.height);
    for (let i = 0; i < pos.length; i++) {
      const p = pos[i]!;
      const v = vel[i]!;
      const h = homes[i]!;
      // Spring toward home, with a little shimmer once there.
      v[0] = (v[0] + (h[0] - p[0]) * 0.02) * 0.88 + Math.sin(t / 300 + i) * 0.05;
      v[1] = (v[1] + (h[1] - p[1]) * 0.02) * 0.88 + Math.cos(t / 340 + i) * 0.05;
      p[0] += v[0];
      p[1] += v[1];
      c.fillStyle = colors[i]!;
      c.fillRect(p[0] - 1, p[1] - 1, 2, 2);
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
