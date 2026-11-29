// loadObjects(name, rows): a generated spiral becomes a table, then a brushable scatterplot
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 340, hint: 'Brush the spiral' });
  const { vg } = stage;

  const rows = Array.from({ length: 240 }, (_, i) => {
    const angle = i * 0.18;
    return { i, x: Math.cos(angle) * (1 + i / 40), y: Math.sin(angle) * (1 + i / 40), turn: Math.floor(angle / (2 * Math.PI)) };
  });
  await vg.coordinator().exec(vg.loadObjects('spiral', rows));

  const brush = vg.Selection.intersect();
  const plot = vg.plot(
    vg.dot(vg.from('spiral'), { x: 'x', y: 'y', fill: 'turn', r: 4 }),
    vg.intervalXY({ as: brush }),
    vg.highlight({ by: brush }),
    vg.xDomain([-7.5, 7.5]),
    vg.yDomain([-7.5, 7.5]),
    vg.margin(10),
    vg.axis(null),
    vg.width(stage.preview ? 200 : Math.min(stage.width, 420)),
    vg.height(stage.preview ? 180 : stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      await stage.ghost.sweep(plot, [[0.1, 0.1], [0.3, 0.3]], [[0.5, 0.45], [0.9, 0.9]], 1800);
      await stage.wait(700);
      stage.ghost.brush(plot, null);
    });
  }
  return stage.dispose;
};

export default mount;
