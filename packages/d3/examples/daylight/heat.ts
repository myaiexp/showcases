// Day length over latitude and date as a heat map, with the pin's latitude as a curve beneath and the date marked
import * as d3 from 'd3';
import { fitCanvas } from '../../shared/canvas.ts';
import { clamp, type Store } from './state.ts';
import { dateOf, dayLength, dayOfYear } from './sun.ts';

export interface Plots {
  resize(w: number, h: number, curve: boolean): void;
  update(): void;
}

/** Night to day: deep navy through blue to gold and pale sunlight. */
export const DAYLIGHT = d3.scaleSequential(d3.interpolateRgbBasis(['#060b1d', '#12285a', '#2f5f9a', '#c9a24a', '#fff0b3'])).domain([0, 24]);

const SVG_NS = 'http://www.w3.org/2000/svg';
const REFS = [
  { lat: 66.56, name: 'Arctic Circle' },
  { lat: 23.44, name: 'Tropic of Cancer' },
  { lat: 0, name: 'Equator' },
  { lat: -23.44, name: 'Tropic of Capricorn' },
  { lat: -66.56, name: 'Antarctic Circle' },
];
let uid = 0;
let image: HTMLCanvasElement | null = null;

/** One pixel per day and per degree of latitude, painted once for the whole page. */
function heatImage(): HTMLCanvasElement {
  if (image) return image;
  const canvas = document.createElement('canvas');
  canvas.width = 365;
  canvas.height = 181;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2d canvas context');
  const lut = d3.range(256).map((i) => d3.rgb(DAYLIGHT((i / 255) * 24)));
  const data = ctx.createImageData(365, 181);
  for (let row = 0; row < 181; row++) {
    for (let col = 0; col < 365; col++) {
      const c = lut[Math.round((dayLength(90 - row, col + 1) / 24) * 255)] ?? lut[0];
      const at = (row * 365 + col) * 4;
      data.data[at] = c?.r ?? 0;
      data.data[at + 1] = c?.g ?? 0;
      data.data[at + 2] = c?.b ?? 0;
      data.data[at + 3] = 255;
    }
  }
  ctx.putImageData(data, 0, 0);
  image = canvas;
  return canvas;
}

export function createPlots(host: HTMLElement, store: Store, interactive: boolean): Plots {
  const canvas = document.createElement('canvas');
  canvas.className = 'dl-heat';
  const svg = d3.create('svg').attr('class', 'dl-plot-svg');
  host.append(canvas, svg.node() as SVGSVGElement);
  const gradId = `dl-grad-${++uid}`;
  const grad = svg.append('defs').append('linearGradient').attr('id', gradId);
  grad
    .selectAll('stop')
    .data(d3.range(0, 1.01, 0.125))
    .join('stop')
    .attr('offset', (d) => d)
    .attr('stop-color', (d) => DAYLIGHT(d * 24));

  const legend = svg.append('g').attr('class', 'legend');
  const legendTitle = legend.append('text').attr('class', 'ttl').attr('y', 12).text('Hours of daylight');
  const bar = legend.append('rect').attr('y', 3).attr('height', 6).attr('rx', 3).attr('fill', `url(#${gradId})`);
  const marks = [
    legend.append('text').attr('class', 'tick').attr('text-anchor', 'start').text('0'),
    legend.append('text').attr('class', 'tick').attr('text-anchor', 'middle').text('12'),
    legend.append('text').attr('class', 'tick').attr('text-anchor', 'end').text('24 h'),
  ];
  const refs = svg.append('g').attr('class', 'refs');
  const frame = svg.append('rect').attr('class', 'frame');
  const yAxis = svg.append('g').attr('class', 'axis');
  const xAxis = svg.append('g').attr('class', 'axis');
  const curveG = svg.append('g').attr('class', 'curve');
  const cFrame = curveG.append('rect').attr('class', 'frame');
  const cHalf = curveG.append('line').attr('class', 'half');
  const cHalfLabel = curveG.append('text').attr('class', 'tick').text('12 h');
  const cYAxis = curveG.append('g').attr('class', 'axis');
  const cLine = curveG.append('path').attr('class', 'line');
  const cDate = curveG.append('line').attr('class', 'date');
  const cDot = curveG.append('circle').attr('class', 'dot').attr('r', 4);
  const latLine = svg.append('line').attr('class', 'lat');
  const dateLine = svg.append('line').attr('class', 'date');
  const dot = svg.append('circle').attr('class', 'dot').attr('r', 5);
  const hitHeat = svg.append('rect').attr('class', 'hit');
  const hitCurve = svg.append('rect').attr('class', 'hit');

  const xs = d3.scaleUtc().domain([dateOf(1, 0), dateOf(366, 0)]);
  const ys = d3.scaleLinear().domain([90, -90]);
  const yc = d3.scaleLinear().domain([0, 24]);
  const curvePath = d3.line<number>();
  let heat = { x: 0, y: 0, w: 1, h: 1 };
  let cur: { x: number; y: number; w: number; h: number } | null = null;
  let drawn = NaN;

  function resize(w: number, h: number, curve: boolean): void {
    const left = 38;
    const top = 22;
    const gap = 10;
    const axisH = 18;
    const curveH = curve ? Math.round(clamp(h * 0.26, 56, 104)) : 0;
    const heatH = Math.max(40, h - top - axisH - (curve ? curveH + gap : 0));
    heat = { x: left, y: top, w: Math.max(40, w - left - 8), h: heatH };
    cur = curve ? { x: left, y: top + heatH + gap, w: heat.w, h: curveH } : null;
    svg.attr('width', w).attr('height', h).attr('viewBox', [0, 0, w, h]);
    xs.range([heat.x, heat.x + heat.w]);
    ys.range([heat.y, heat.y + heat.h]);
    const ctx = fitCanvas(canvas, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(heatImage(), heat.x, heat.y, heat.w, heat.h);

    const barW = Math.min(110, heat.w * 0.4);
    const barX = heat.x + heat.w - barW;
    legend.attr('transform', `translate(${barX},0)`);
    bar.attr('width', barW);
    legendTitle.attr('x', heat.x - barX).attr('text-anchor', 'start');
    marks.forEach((m, i) => m.attr('x', (i * barW) / 2).attr('y', 20));
    frame.attr('x', heat.x).attr('y', heat.y).attr('width', heat.w).attr('height', heat.h);

    const refData = heat.h >= 170 ? REFS : [];
    refs
      .selectAll<SVGGElement, (typeof REFS)[number]>('g')
      .data(refData, (d) => d.name)
      .join((enter) => {
        const g = enter.append('g');
        g.append('line');
        g.append('text');
        return g;
      })
      .each(function (d) {
        const g = d3.select(this);
        g.select('line').attr('x1', heat.x).attr('x2', heat.x + heat.w).attr('y1', ys(d.lat)).attr('y2', ys(d.lat));
        g.select('text').attr('x', heat.x + 5).attr('y', ys(d.lat) - 3).text(d.name);
      });

    yAxis
      .attr('transform', `translate(${heat.x},0)`)
      .call(
        d3
          .axisLeft(ys)
          .tickValues(heat.h >= 150 ? [-60, -30, 0, 30, 60] : [-60, 0, 60])
          .tickSize(3)
          .tickPadding(3)
          .tickFormat((d) => (d.valueOf() === 0 ? '0°' : `${Math.abs(d.valueOf())}°${d.valueOf() > 0 ? 'N' : 'S'}`)),
      );
    const bottom = cur ? cur.y + cur.h : heat.y + heat.h;
    xAxis
      .attr('transform', `translate(0,${bottom})`)
      .call(d3.axisBottom(xs).ticks(d3.utcMonth.every(heat.w < 360 ? 2 : 1)).tickSize(3).tickPadding(3).tickFormat((d) => d3.utcFormat('%b')(d as Date)));

    curveG.attr('display', cur ? null : 'none');
    if (cur) {
      yc.range([cur.y + cur.h, cur.y]);
      cFrame.attr('x', cur.x).attr('y', cur.y).attr('width', cur.w).attr('height', cur.h);
      cHalf.attr('x1', cur.x).attr('x2', cur.x + cur.w).attr('y1', yc(12)).attr('y2', yc(12));
      cHalfLabel.attr('x', cur.x + cur.w - 4).attr('y', yc(12) - 3).attr('text-anchor', 'end');
      cYAxis.attr('transform', `translate(${cur.x},0)`).call(d3.axisLeft(yc).tickValues([0, 24]).tickSize(3).tickPadding(3).tickFormat((d) => `${d} h`));
    }
    hitHeat.attr('x', heat.x).attr('y', heat.y).attr('width', heat.w).attr('height', heat.h);
    hitCurve.attr('display', cur ? null : 'none');
    if (cur) hitCurve.attr('x', cur.x).attr('y', cur.y).attr('width', cur.w).attr('height', cur.h);
    drawn = NaN;
    update();
  }

  function update(): void {
    const s = store.get();
    const x = xs(dateOf(s.day, 0));
    const y = ys(s.lat);
    latLine.attr('x1', heat.x).attr('x2', heat.x + heat.w).attr('y1', y).attr('y2', y);
    dateLine.attr('x1', x).attr('x2', x).attr('y1', heat.y).attr('y2', heat.y + heat.h);
    dot.attr('cx', x).attr('cy', y);
    if (!cur) return;
    if (drawn !== s.lat) {
      drawn = s.lat;
      const days = d3.range(1, 366, 4).concat(365);
      curvePath.x((d) => xs(dateOf(d, 0))).y((d) => yc(dayLength(s.lat, d)));
      cLine.attr('d', curvePath(days));
    }
    const cy = yc(dayLength(s.lat, s.day));
    cDate.attr('x1', x).attr('x2', x).attr('y1', cur.y).attr('y2', cur.y + cur.h);
    cDot.attr('cx', x).attr('cy', cy);
  }

  if (interactive) {
    const svgNode = svg.node() as SVGSVGElement;
    const dayAt = (px: number): number => clamp(Math.floor(dayOfYear(xs.invert(clamp(px, heat.x, heat.x + heat.w)))), 1, 365);
    const pick = (event: d3.D3DragEvent<SVGRectElement, undefined, unknown>, withLat: boolean): void => {
      if (withLat) store.set({ day: dayAt(event.x), lat: Math.round(clamp(ys.invert(clamp(event.y, heat.y, heat.y + heat.h)), -90, 90) * 10) / 10 });
      else store.set({ day: dayAt(event.x) });
    };
    const behaviour = (withLat: boolean) =>
      d3
        .drag<SVGRectElement, undefined>()
        .container(svgNode)
        .on('start drag', (event: d3.D3DragEvent<SVGRectElement, undefined, unknown>) => pick(event, withLat));
    hitHeat.call(behaviour(true));
    hitCurve.call(behaviour(false));
  }

  return { resize, update };
}
