// hspace(px) and vspace('1em') between the same three views
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 200, hint: 'Pick a gap' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const gaps: [number | string, number | string][] = [[0, 0], [24, '1em'], [64, '3em']];
  const w = Math.floor(stage.width / 2) - 40;
  const layout = (hgap: number | string, vgap: number | string) => {
    const plot = (field: string) =>
      vg.plot(
        vg.rectY(vg.from('penguins'), { x: vg.bin(field), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
        vg.xLabel(field),
        vg.width(w),
        vg.height(stage.preview ? 70 : 140),
      );
    return vg.vconcat(
      vg.menu({ label: `hspace(${JSON.stringify(hgap)}), vspace(${JSON.stringify(vgap)})`, options: ['Gap'] }),
      vg.vspace(vgap),
      vg.hconcat(plot('body_mass'), vg.hspace(hgap), plot('flipper_length')),
    );
  };
  const views = gaps.map(([h, v]) => layout(h, v));
  const holder = document.createElement('div');
  holder.append(views[0]!);
  stage.show(holder);

  if (stage.preview) {
    let i = 0;
    stage.every(1300, () => holder.replaceChildren(views[++i % views.length]!));
  } else {
    const select = document.createElement('select');
    gaps.forEach(([h, v], i) => select.add(new Option(`hspace ${h}, vspace ${v}`, String(i))));
    select.addEventListener('change', () => holder.replaceChildren(views[+select.value]!));
    stage.show(select);
  }
  return stage.dispose;
};

export default mount;
