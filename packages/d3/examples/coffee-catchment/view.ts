// The map: the city, each shop's Voronoi cell, the shop markers (yours is draggable) and the heat layer
import * as d3 from 'd3';
import type { Stage } from '../../shared/stage.ts';
import { PEOPLE, percentShort, SHOPS, YOU } from './data.ts';
import type { Game } from './game.ts';
import { buildGround } from './ground.ts';
import { createHeat, type Heat } from './heat.ts';
import type { Shop } from './market.ts';

type G = d3.Selection<SVGGElement, undefined, null, undefined>;

export interface MapView {
  node: SVGSVGElement;
  /** Side of the square city in px. */
  side(): number;
  heat: Heat;
  /** The marker element of shop `i`, which carries its move transition. */
  shopNode(i: number): SVGGElement;
  resize(w: number, h: number): void;
  /** Redraws now (cells, markers, trail). */
  draw(): void;
}

const CUP = 'M-5.5 -4.5h9v5.5a4 4 0 0 1-4 4h-1a4 4 0 0 1-4-4zM3.5 -2.5h1.4a2.2 2.2 0 0 1 0 4.4h-1.4';
const polygonPath = (poly: [number, number][] | null): string => (poly ? `M${poly.map((p) => p.join(',')).join('L')}Z` : '');

/** Label offsets (from each shop) that keep the percentages apart: below the shop (above near the bottom edge), then nudged until no two overlap. */
function placeLabels(px: Shop[], s: number, icon: number): Shop[] {
  const w = 30 * icon;
  const h = 14 * icon;
  const at = px.map((p): Shop => [0, p[1] > s - 38 * icon ? -19 * icon : 28 * icon]);
  // Box centres in sheet coordinates (the text baseline sits about 0.35 of a line below the centre).
  const cx = (i: number): number => (px[i] as Shop)[0] + (at[i] as Shop)[0];
  const cy = (i: number): number => (px[i] as Shop)[1] + (at[i] as Shop)[1] - 4 * icon;
  for (let pass = 0; pass < 8; pass++) {
    let moved = false;
    for (let i = 0; i < px.length; i++) {
      for (let j = i + 1; j < px.length; j++) {
        const ox = w - Math.abs(cx(i) - cx(j));
        const oy = h - Math.abs(cy(i) - cy(j));
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        const a = at[i] as Shop;
        const b = at[j] as Shop;
        if (oy <= ox) {
          const d = (cy(i) <= cy(j) ? -1 : 1) * (oy / 2 + 0.5);
          a[1] += d;
          b[1] -= d;
        } else {
          const d = (cx(i) <= cx(j) ? -1 : 1) * (ox / 2 + 0.5);
          a[0] += d;
          b[0] -= d;
        }
      }
    }
    if (!moved) break;
  }
  // Keep each box inside the sheet.
  for (let i = 0; i < px.length; i++) {
    const a = at[i] as Shop;
    a[0] = Math.max(w / 2 - (px[i] as Shop)[0], Math.min(s - w / 2 - (px[i] as Shop)[0], a[0]));
    a[1] = Math.max(h - 2 * icon - (px[i] as Shop)[1], Math.min(s - 3 * icon - (px[i] as Shop)[1], a[1]));
  }
  return at;
}

export function createMap(stage: Stage, game: Game, interactive: boolean): MapView {
  const svg = d3.create('svg').attr('class', interactive ? 'cc-map full' : 'cc-map');
  svg.append('rect').attr('class', 'ground');
  const sheet: G = svg.append('g').attr('class', 'sheet');
  const ground = buildGround(sheet, game.res);
  const heatLayer: G = sheet.append('g').attr('class', 'heat');
  const cells = sheet.append('g').attr('class', 'cells');
  const mesh = sheet.append('path').attr('class', 'mesh');
  const trail = sheet.append('path').attr('class', 'trail');
  const best: G = sheet.append('g').attr('class', 'best');
  const hit = sheet.append('rect').attr('class', 'hit');
  const shopLayer = sheet.append('g').attr('class', 'shops');
  const heat = createHeat(stage, game, heatLayer, best);
  stage.root.append(svg.node() as SVGSVGElement);

  cells
    .selectAll('path')
    .data(SHOPS)
    .join('path')
    .attr('class', 'cell')
    .attr('fill', (d) => d.color);
  const groups = shopLayer
    .selectAll<SVGGElement, (typeof SHOPS)[number]>('g.shop')
    .data(SHOPS)
    .join('g')
    .attr('class', (_, i) => (i === YOU ? 'shop you' : 'shop'));
  groups.append('circle').attr('class', 'badge').attr('fill', (d) => d.color);
  groups.append('path').attr('class', 'cup').attr('d', CUP);
  groups.append('text').attr('class', 'share').attr('text-anchor', 'middle');
  groups.filter((_, i) => i === YOU).insert('circle', '.badge').attr('class', 'ring');
  groups.filter((_, i) => i === YOU).raise();
  groups.append('title').text((d) => d.name);

  let s = 1;
  let icon = 1;
  const draw = (): void => {
    const px = game.shops.map((p): Shop => [p[0] * s, p[1] * s]);
    const voronoi = d3.Delaunay.from(px).voronoi([0, 0, s, s]);
    cells.selectAll<SVGPathElement, unknown>('path').attr('d', (_, i) => polygonPath(voronoi.cellPolygon(i) as [number, number][] | null));
    mesh.attr('d', voronoi.render());
    groups.attr('transform', (_, i) => `translate(${(px[i] as Shop)[0]},${(px[i] as Shop)[1]})`);
    const labels = placeLabels(px, s, icon);
    groups
      .select<SVGTextElement>('.share')
      .text((_, i) => percentShort((game.counts[i] as number) / PEOPLE))
      .attr('x', (_, i) => (labels[i] as Shop)[0])
      .attr('y', (_, i) => (labels[i] as Shop)[1]);
    const t = game.trail;
    trail.attr('d', t ? `M${t.from[0] * s},${t.from[1] * s}Q${t.ctrl[0] * s},${t.ctrl[1] * s} ${t.to[0] * s},${t.to[1] * s}` : null);
  };

  const sizeIcons = (): void => {
    icon = Math.max(0.85, Math.min(1.15, s / 480));
    groups.select('.badge').attr('r', (_, i) => (i === YOU ? 14 : 11.5) * icon);
    groups.select('.ring').attr('r', 21 * icon);
    groups.select('.cup').attr('transform', (_, i) => `scale(${(i === YOU ? 1.15 : 0.95) * icon})`);
    groups.select('.share').style('font-size', `${Math.round(12 * icon)}px`);
  };

  if (interactive) {
    const drag = d3
      .drag<SVGGElement, (typeof SHOPS)[number]>()
      .container(sheet.node() as SVGGElement)
      .subject(() => ({ x: (game.shops[YOU] as Shop)[0] * s, y: (game.shops[YOU] as Shop)[1] * s }))
      .on('drag', (e: d3.D3DragEvent<SVGGElement, unknown, { x: number; y: number }>) => {
        if (!game.busy) game.move(YOU, e.x / s, e.y / s);
      });
    groups.filter((_, i) => i === YOU).call(drag);
    hit.on('click', (e: MouseEvent) => {
      const [x, y] = d3.pointer(e, sheet.node());
      if (!game.busy) game.move(YOU, x / s, y / s);
    });
  }

  return {
    node: svg.node() as SVGSVGElement,
    side: () => s,
    heat,
    shopNode: (i) => groups.nodes()[i] as SVGGElement,
    resize(w, h) {
      const pad = interactive ? 6 : 0;
      s = Math.max(120, Math.floor(Math.min(w, h) - 2 * pad));
      svg.attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`);
      svg.select('.ground').attr('width', w).attr('height', h);
      sheet.attr('transform', `translate(${Math.round((w - s) / 2)},${Math.round((h - s) / 2)})`);
      const ox = Math.round((w - s) / 2);
      const oy = Math.round((h - s) / 2);
      sheet.select('.hit').attr('width', s).attr('height', s);
      ground.resize(s, w, h, ox, oy);
      heat.resize(s);
      sizeIcons();
      draw();
    },
    draw,
  };
}
