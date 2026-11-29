// A menu swaps the d3-format string used for the y axis ticks
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a tick format' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('metros', 'data/metros.parquet'));

  const formats = [
    { label: '~s  (SI prefix)', value: '~s' },
    { label: ',d  (thousands)', value: ',d' },
    { label: '$,.2~s  (dollars)', value: '$,.2~s' },
    { label: '.1e  (exponent)', value: '.1e' },
    { label: '.0%  (percent)', value: '.0%' },
  ];
  const fmt = vg.Param.value('~s');
  const plot = vg.plot(
    vg.barY(vg.from('metros'), { x: 'nyt_display', y: 'POP_2015', fill: 'steelblue', sort: { x: '-y', limit: 12 } }),
    vg.yTickFormat(fmt),
    vg.xTickRotate(-30),
    vg.xLabel(null),
    vg.marginBottom(stage.preview ? 56 : 80),
    vg.marginLeft(60),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.menu({ label: 'yTickFormat', as: fmt, options: formats }), plot));

  if (stage.preview) {
    let i = 0;
    stage.every(1300, () => fmt.update(formats[++i % formats.length]!.value));
  }
  return stage.dispose;
};

export default mount;
