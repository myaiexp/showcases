// Color.ranges and Color.maxValues for every mode, with a colour normalized to 0..1 by normalize()
import { CanvasSpace, Color, type ColorType } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const MODES: ColorType[] = ['rgb', 'hsl', 'hsb', 'lab', 'lch', 'luv', 'xyz', 'oklab', 'oklch'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each bar is one channel of the mode: its full range, and where the current colour sits in it.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  const shown = stage.preview ? MODES.slice(0, 5) : MODES;
  const channels = ['#ff6b6b', '#ffd166', '#4dd0e1'];

  space.add((time) => {
    const base = Color.oklch(0.7, 0.14, (time / 50) % 360).toMode('rgb', true);
    const rowH = space.height / shown.length;
    const barX = stage.preview ? 56 : 80;
    const barW = space.width - barX - 10;
    const out: string[] = [];

    shown.forEach((mode, i) => {
      // ranges[mode] holds a [min, max] pair per channel; maxValues(mode) is the max of each.
      const range = Color.ranges[mode]!;
      const max = Color.maxValues(mode);
      const c = base.clone().toMode(mode, true);
      const n = c.$normalize(true); // a new Color with every channel scaled to 0..1
      form.font(stage.preview ? 10 : 13).fillOnly('#8fa0c8').text([6, i * rowH + rowH / 2 + 4], mode);
      for (let ch = 0; ch < 3; ch++) {
        const y = i * rowH + 4 + ch * ((rowH - 8) / 3);
        const h = (rowH - 8) / 3 - 2;
        const t = Math.min(1, Math.max(0, n[ch]!));
        form.fillOnly('rgba(255,255,255,0.08)').rect([[barX, y], [barX + barW, y + h]]);
        form.fillOnly(channels[ch]!).rect([[barX, y], [barX + barW * t, y + h]]);
      }
      out.push(`${mode.padEnd(6)} max ${[max[0], max[1], max[2]].join(' ')}  range[0] ${range[0]!.join('..')}  normalized ${[n[0], n[1], n[2]].map((v) => v!.toFixed(2)).join(' ')}`);
    });
    stage.info(out.join('\n'));
  });

  space.bindMouse().bindTouch().play();
  stage.say(stage.preview ? 'Color.ranges, $normalize' : 'Color.ranges[mode], Color.maxValues(mode), color.$normalize(true)');
  return stage.dispose;
};

export default mount;
