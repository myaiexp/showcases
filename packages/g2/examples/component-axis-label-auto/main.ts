// Labels that rotate, hide or wrap to fit: the axis label auto-layout options
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const modes = ['labelAutoRotate', 'labelAutoHide', 'labelAutoEllipsis', 'labelAutoWrap', 'none'] as const;
type Mode = (typeof modes)[number];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const rows = await csv('world-history.csv');
    const data = rows.slice(0, 22).map((d) => ({ name: d.civilization as string, years: d.end - d.start }));

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (mode: Mode) => {
      chart.options({
        type: 'interval',
        data,
        encode: { x: 'name', y: 'years', color: '#4ea1ff' },
        axis: {
          y: { title: 'years' },
          x: {
            title: `x axis: ${mode}`,
            // The auto options need a fixed axis size to lay the labels out in.
            size: stage.preview ? 60 : 110,
            labelAutoRotate: mode === 'labelAutoRotate' ? { optionalAngles: [0, 30, 45, 90] } : false,
            labelAutoHide: mode === 'labelAutoHide',
            labelAutoEllipsis: mode === 'labelAutoEllipsis' ? { suffix: '…', minLength: 6, maxLength: 14 } : false,
            labelAutoWrap: mode === 'labelAutoWrap' ? { wordWrapWidth: 70, maxLines: 3 } : false,
          },
        },
      });
      return chart.render();
    };
    await draw('labelAutoRotate');

    if (stage.bar) select(stage.bar, 'auto layout', modes, 'labelAutoRotate', (v) => draw(v));
    if (stage.preview) stage.every(1800, (i) => draw(modes[i % (modes.length - 1)]!));
  });

export default mount;
