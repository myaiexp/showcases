// makeClient: a query function and a queryResult callback draw an SVG bar chart
import { Query, count } from '@uwdata/mosaic-sql';
import { makeClient } from '@uwdata/mosaic-core';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the slider: only penguins up to that body mass are counted' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  // The slider publishes "body_mass <= value" into this selection.
  const limit = vg.Selection.single();
  const slider = vg.slider({ label: 'Up to', min: 2700, max: 6300, step: 50, value: 3500, as: limit, field: 'body_mass', select: 'interval' });

  const W = stage.preview ? 240 : 420;
  const holder = document.createElement('div');
  holder.innerHTML = `<svg viewBox="0 0 ${W} 120" width="${W}" height="120"></svg>`;
  const svg = holder.firstElementChild as SVGSVGElement;

  const client = makeClient({
    coordinator: vg.coordinator(),
    selection: limit,
    query: (filter) => Query.from('penguins').select('species', { n: count() }).where(filter).groupby('species').orderby('species'),
    queryResult: (data) => {
      const rows = (data as { toArray(): { species: string; n: number }[] }).toArray();
      const colours = ['#4e79a7', '#f28e2b', '#59a14f'];
      svg.innerHTML = rows
        .map((row, i) => {
          const h = Number(row.n) * 0.7;
          const x = 20 + i * (W / 3);
          return `<rect x="${x}" y="${100 - h}" width="${W / 3 - 40}" height="${h}" fill="${colours[i % 3]}"></rect>` +
            `<text x="${x}" y="115" fill="currentColor" font-size="10">${row.species} ${row.n}</text>`;
        })
        .join('');
    },
  });
  stage.onDispose(() => vg.coordinator().disconnect(client));

  stage.show(vg.vconcat(slider, holder));

  if (stage.preview) {
    const input = slider.querySelector('input')!;
    let t = 0;
    stage.every(500, () => {
      input.value = String(3000 + Math.round(1500 * (1 + Math.sin((t += 0.4)))));
      input.dispatchEvent(new Event('input'));
    });
  }
  return stage.dispose;
};

export default mount;
