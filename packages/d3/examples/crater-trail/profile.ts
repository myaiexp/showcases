// The elevation profile: area chart, scrub cursor, and a brush strip underneath
import * as d3 from 'd3';
import { formatDistance } from './data.ts';
import type { Route } from './route.ts';
import { gradeAt, profileAt, type ProfilePoint } from './terrain.ts';

export interface ProfileView {
  node: SVGSVGElement;
  /** `strip` is the height of the brush strip at the bottom; `compact` drops axes and readouts. */
  resize(w: number, h: number, strip: number, compact: boolean): void;
  /** Shows only the first `f` (0..1) of the chart; null shows all. */
  setReveal(f: number | null): void;
}

let uid = 0;
const whole = d3.format(',.0f');
const gradeText = (g: number): string => {
  const r = Math.round(g);
  return `${r > 0 ? '+' : ''}${r}%`;
};

export function createProfile(parent: HTMLElement, route: Route, interactive: boolean): ProfileView {
  const id = `ct-${++uid}`;
  const svg = d3.create('svg').attr('class', 'ct-profile').attr('role', 'img').attr('aria-label', 'Elevation profile of the route');
  parent.append(svg.node() as SVGSVGElement);
  const defs = svg.append('defs');
  const grad = defs.append('linearGradient').attr('id', `${id}-g`).attr('x1', 0).attr('x2', 0).attr('y1', 0).attr('y2', 1);
  grad.append('stop').attr('class', 'g0').attr('offset', '0%');
  grad.append('stop').attr('class', 'g1').attr('offset', '100%');
  const clip = defs.append('clipPath').attr('id', `${id}-c`).append('rect');

  const chart = svg.append('g').attr('class', 'chart');
  const axisY = chart.append('g').attr('class', 'axis axis-y');
  const axisX = chart.append('g').attr('class', 'axis axis-x');
  const area = chart.append('path').attr('class', 'area').attr('fill', `url(#${id}-g)`).attr('clip-path', `url(#${id}-c)`);
  const line = chart.append('path').attr('class', 'line').attr('clip-path', `url(#${id}-c)`);
  const band = chart.append('rect').attr('class', 'band');
  const cursor = chart.append('g').attr('class', 'cursor').attr('display', 'none');
  const cursorLine = cursor.append('line');
  cursor.append('circle').attr('r', 4.5);
  const readout = cursor.append('text').attr('class', 'readout').attr('y', -2);
  const empty = chart.append('text').attr('class', 'empty').attr('text-anchor', 'middle').text('Add a second waypoint to see the climb');
  const scrub = chart.append('rect').attr('class', 'scrub');

  const strip = svg.append('g').attr('class', 'strip');
  const stripBg = strip.append('rect').attr('class', 'strip-bg').attr('rx', 6);
  const stripArea = strip.append('path').attr('class', 'strip-area');
  const brushG = strip.append('g').attr('class', 'brush');
  const hint = strip.append('text').attr('class', 'strip-hint').attr('text-anchor', 'middle').attr('dominant-baseline', 'middle').text('Drag here to light up a stretch on the map');

  const x = d3.scaleLinear();
  const y = d3.scaleLinear();
  const yMini = d3.scaleLinear();
  let cw = 100;
  let ch = 60;
  let stripH = 0;
  let compact = false;
  let silent = false;
  let reveal: number | null = null;
  const margin = { l: 44, r: 14, t: 14, b: 22 };
  const areaGen = d3.area<ProfilePoint>().x((p) => x(p.d)).y0(() => ch).y1((p) => y(p.z));
  const lineGen = d3.line<ProfilePoint>().x((p) => x(p.d)).y((p) => y(p.z));
  const miniGen = d3.area<ProfilePoint>().x((p) => x(p.d)).y0(() => Math.max(1, stripH - 6)).y1((p) => yMini(p.z));
  const brush = d3.brushX<undefined>().on('brush end', (e: d3.D3BrushEvent<undefined>) => {
    if (silent) return;
    const s = e.selection as [number, number] | null;
    route.setBrush(s ? [x.invert(s[0]), x.invert(s[1])] : null);
  });

  const drawProbe = (): void => {
    const { profile } = route.derived;
    const at = route.cursor === null ? null : profileAt(profile, route.cursor);
    if (at) {
      const px = x(at.d);
      cursor.attr('display', null).attr('transform', `translate(${px},0)`);
      cursorLine.attr('y1', 0).attr('y2', ch);
      cursor.select('circle').attr('cy', y(at.z));
      const g = gradeAt(profile, at.d);
      const flip = px > cw * 0.55;
      readout
        .attr('display', compact ? 'none' : null)
        .attr('text-anchor', flip ? 'end' : 'start')
        .attr('x', flip ? -6 : 6)
        .text(`${formatDistance(at.d)}  \u00b7  ${whole(at.z)} m  \u00b7  ${gradeText(g)}`);
    } else cursor.attr('display', 'none');
    const b = route.brush;
    band.attr('display', b ? null : 'none');
    if (b) band.attr('x', x(b[0])).attr('width', Math.max(1, x(b[1]) - x(b[0]))).attr('y', 0).attr('height', ch);
    hint.attr('display', b || compact || profile.length === 0 ? 'none' : null);
  };

  const syncBrush = (): void => {
    const b = route.brush;
    if (!interactive) return;
    silent = true;
    brushG.call(brush.move, b ? [x(b[0]), x(b[1])] : null);
    silent = false;
  };

  const draw = (): void => {
    const { profile, stats } = route.derived;
    const has = profile.length > 1 && stats !== null;
    empty.attr('display', has || compact ? 'none' : null).attr('x', cw / 2).attr('y', ch / 2);
    for (const s of [area, line, axisX, axisY, stripArea]) s.attr('display', has ? null : 'none');
    strip.attr('display', stripH > 0 && has ? null : 'none');
    scrub.attr('width', cw).attr('height', ch);
    if (!has || !stats) return drawProbe();
    x.domain([0, stats.distance]).range([0, cw]);
    y.domain([stats.minZ - 6, stats.maxZ + 6]).nice(4).range([ch, 0]);
    yMini.domain(y.domain()).range([Math.max(1, stripH - 6), 0]);
    area.attr('d', areaGen(profile));
    line.attr('d', lineGen(profile));
    stripArea.attr('d', miniGen(profile));
    const unit = (scale: d3.ScaleLinear<number, number>, n: number) => {
      const last = scale.ticks(n).pop();
      return (d: d3.NumberValue): string => (+d === last ? `${whole(+d)} m` : whole(+d));
    };
    const nx = Math.max(2, Math.floor(cw / 90));
    axisX.attr('transform', `translate(0,${ch})`).attr('display', compact ? 'none' : null).call(d3.axisBottom(x).ticks(nx).tickSizeOuter(0).tickFormat(unit(x, nx)));
    axisY.attr('display', compact ? 'none' : null).call(d3.axisLeft(y).ticks(4).tickSize(-cw).tickFormat(unit(y, 4)));
    syncBrush();
    drawProbe();
  };

  if (interactive) {
    let pressed = false;
    const set = (e: PointerEvent): void => {
      if (route.derived.profile.length < 2) return;
      route.setCursor(x.invert(d3.pointer(e, scrub.node())[0]));
    };
    scrub
      .on('pointerdown', (e: PointerEvent) => {
        pressed = true;
        scrub.node()?.setPointerCapture(e.pointerId);
        set(e);
      })
      .on('pointermove', (e: PointerEvent) => {
        if (pressed || e.pointerType === 'mouse') set(e);
      })
      .on('pointerup pointercancel', () => {
        pressed = false;
      });
  } else {
    scrub.attr('display', 'none');
    brushG.attr('display', 'none');
  }

  route.subscribe((change) => (change === 'route' ? draw() : drawProbe()));

  return {
    node: svg.node() as SVGSVGElement,
    resize(w, h, strip_, compact_) {
      compact = compact_;
      stripH = strip_;
      Object.assign(margin, compact ? { l: 8, r: 8, t: 6, b: 4 } : { l: 44, r: 14, t: 16, b: 22 });
      cw = Math.max(40, w - margin.l - margin.r);
      ch = Math.max(30, h - strip_ - margin.t - margin.b);
      svg.attr('width', w).attr('height', h).attr('viewBox', [0, 0, w, h].join(' '));
      chart.attr('transform', `translate(${margin.l},${margin.t})`);
      clip.attr('x', 0).attr('y', -margin.t).attr('height', ch + margin.t + 2);
      setReveal(reveal);
      const top = h - strip_ + 4;
      strip.attr('transform', `translate(${margin.l},${top})`);
      stripBg.attr('width', cw).attr('height', Math.max(1, strip_ - 6));
      hint.attr('x', cw / 2).attr('y', Math.max(1, strip_ - 6) / 2);
      brush.extent([[0, 0], [cw, Math.max(1, strip_ - 6)]]);
      if (interactive) brushG.call(brush);
      draw();
    },
    setReveal,
  };

  function setReveal(f: number | null): void {
    reveal = f;
    clip.attr('width', f === null ? cw + 2 : cw * f);
  }
}
