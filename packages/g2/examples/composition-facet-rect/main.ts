// Small multiples in a grid with facetRect: barley yields by site (rows) and year (columns)
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      // year is a number in the file; as a string it gets a categorical colour, one per year.
      const data = (await csv('barley.csv')).map((d) => ({ ...d, year: String(d.year) })); // yield, variety, year, site
      const small = stage.preview;

      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'facetRect',
        theme: 'classicDark',
        data,
        // x splits the facets into columns and y into rows; each cell gets the matching rows.
        encode: { x: 'year', y: 'site' },
        paddingLeft: small ? 20 : 120,
        paddingBottom: small ? 10 : 40,
        axis: small ? false : undefined,
        children: [
          {
            type: 'point',
            theme: 'classicDark',
            encode: { x: 'yield', y: 'variety', color: 'year', shape: 'point' },
            axis: small ? false : { x: { title: 'yield (bushels/acre)' }, y: { title: false } },
            legend: small ? false : { color: { position: 'top' } },
            style: { r: small ? 2 : 3 },
          },
        ],
      });
      await chart.render();
    },
    { height: 640 },
  );

export default mount;
