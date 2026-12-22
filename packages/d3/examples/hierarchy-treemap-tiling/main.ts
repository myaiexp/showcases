// One hierarchy, every treemap tiling method
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { apiOutline } from '../../shared/api.ts';
import { moduleColor } from '../../shared/a-hier-data.ts';
import { createStage } from '../../shared/stage.ts';

type O = ReturnType<typeof apiOutline>;
const tiles = ['treemapSquarify', 'treemapBinary', 'treemapSlice', 'treemapDice', 'treemapSliceDice', 'treemapResquarify'] as const;
type Tile = (typeof tiles)[number];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const base = d3.hierarchy(apiOutline()).sum((d) => d.size ?? 0).sort((a, b) => d3.descending(a.value, b.value));
      const g = svg.append('g').attr('transform', 'translate(0,20)');
      const label = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      let tile: Tile = 'treemapSquarify', ratio = (1 + Math.sqrt(5)) / 2;
      // Resquarify keeps one tile function between calls, so it is made once.
      const resq = d3.treemapResquarify;

      function draw(): void {
        const t = tile === 'treemapSquarify' ? d3.treemapSquarify.ratio(ratio) : tile === 'treemapResquarify' ? resq : d3[tile];
        const root = d3.treemap<O>().tile(t).size([width, height - 20]).paddingInner(1)(base.copy().sum((d) => d.size ?? 0).sort((a, b) => d3.descending(a.value, b.value)));
        label.text(`treemap().tile(${tile === 'treemapSquarify' ? `treemapSquarify.ratio(${ratio.toFixed(2)})` : tile})`);
        g.selectAll<SVGRectElement, d3.HierarchyRectangularNode<O>>('rect').data(root.leaves(), (d) => d.ancestors().map((a) => a.data.name).join('/')).join('rect')
          .attr('fill', (d) => moduleColor(d)).attr('rx', 1)
          .transition().duration(800).attr('x', (d) => d.x0).attr('y', (d) => d.y0).attr('width', (d) => Math.max(0, d.x1 - d.x0)).attr('height', (d) => Math.max(0, d.y1 - d.y0));
      }
      draw();
      if (stage.bar) {
        select(stage.bar, 'tile', tiles, tile, (v) => ((tile = v), draw()));
        slider(stage.bar, 'squarify ratio', [1, 6, 0.1], ratio, (v) => {
          tile = 'treemapSquarify';
          ratio = v;
          draw();
        });
      } else {
        stage.every(1800, (i) => ((tile = tiles[i % tiles.length]!), draw()));
      }
    },
    { height: 520 },
  );

export default mount;
