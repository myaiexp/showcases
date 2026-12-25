// Inline markup: print() tags for foreground, background, invert, rotation and flips
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Tags nest, and each one changes only the glyphs inside it.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));

  t.draw(() => {
    t.background(8, 10, 16);
    const { cols, rows } = t.grid!;
    const blink = Math.floor(t.secs * 2) % 2 === 0 ? 'SYNC' : 'LIVE';
    const lines = [
      '[fg=#4ade80]READY[/fg] [bg=#102a50]BUFFER[/bg] [inv]HOT[/inv]',
      `status: [fg=#ffd23f][inv]${blink}[/inv][/fg]  angle: [rot=${Math.floor(t.secs * 90) % 360}]>[/rot]`,
      '[fx]flipX: abc[/fx]   [fy]flipY: abc[/fy]',
      '[fg=#ff7ab0]nested [bg=#203060]fg and [inv]bg[/inv] and[/bg] fg[/fg]',
    ];
    t.printAlign('center', 'middle');
    t.charColor(210, 220, 235);
    lines.forEach((line, i) => t.print(line, 0, Math.round((i - 1.5) * Math.max(2, rows * 0.15))));
    void cols;
  });

  return stage.dispose;
};

export default mount;
