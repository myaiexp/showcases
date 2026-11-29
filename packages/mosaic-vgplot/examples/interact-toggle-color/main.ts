// toggleColor fills an intersect selection that highlight reads back
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click a dot; shift-click to add more species' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const picked = vg.Selection.intersect();
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3.5 }),
    vg.toggleColor({ as: picked }),
    vg.highlight({ by: picked, fillOpacity: 0.12 }),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      const dots = stage.ghost.items(plot, 0);
      const first = (s: string): Element | undefined => dots.find((d) => d.getAttribute('fill') === s);
      const fills = [...new Set(dots.map((d) => d.getAttribute('fill')))];
      const a = first(fills[0]!);
      const b = first(fills[1]!);
      if (a) stage.ghost.tap(a);
      await stage.wait(1200);
      if (b) stage.ghost.tap(b, { shift: true });
      await stage.wait(1200);
      if (a) stage.ghost.tap(a, { shift: true });
      await stage.wait(1000);
      if (b) stage.ghost.tap(b, { shift: true });
      await stage.wait(800);
    }, 300);
  }
  return stage.dispose;
};

export default mount;
