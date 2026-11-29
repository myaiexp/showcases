// 45,000 WNBA shots binned into hexagons: size is volume, colour is points per shot
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 440 });
  const { vg } = stage;

  await vg.coordinator().exec([
    vg.loadParquet('shots', 'data/wnba-shots-2023.parquet'),
    vg.loadParquet('court', 'data/wnba-half-court.parquet'),
  ]);

  const team = vg.Selection.single();
  const pick = vg.menu({ label: 'Team', as: team, from: 'shots', column: 'team_name' });

  const chart = vg.plot(
    vg.hexbin(vg.from('shots', { filterBy: team }), {
      x: 'x_position',
      y: 'y_position',
      r: vg.count(),
      fill: vg.avg('score_value'),
      binWidth: 12,
    }),
    vg.line(vg.from('court'), { x: 'x', y: 'y', z: 'z', stroke: 'currentColor', strokeOpacity: 0.5 }),
    vg.xDomain([0, 50]),
    vg.yDomain([0, 35]),
    // Shots at the rim outnumber the rest a hundredfold: clamping the radius keeps the others visible.
    vg.rDomain([0, 60]),
    vg.rClamp(true),
    vg.rRange([1, 7]),
    vg.colorScheme('YlOrRd'),
    vg.colorDomain([0, 1.4]),
    vg.colorLegend({ label: 'Points per shot' }),
    vg.aspectRatio(1),
    vg.axis(null),
    vg.margin(10),
    vg.width(stage.width),
    vg.height(stage.height),
  );

  if (stage.preview) {
    stage.show(chart);
    let i = 0;
    stage.every(2400, () => stage.ghost.pick(pick, (i = (i % 12) + 1)));
  } else {
    stage.show(vg.vconcat(pick, chart));
  }
  return stage.dispose;
};

export default mount;
