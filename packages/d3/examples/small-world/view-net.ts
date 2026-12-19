// Small World: the network drawing, a ring of curved links or a force layout, with rewiring and chain highlights
import * as d3 from 'd3';
import type { Stage } from '../../shared/stage.ts';
import { COLORS, N } from './data.ts';
import type { Edge } from './graph.ts';

export type Mode = 'ring' | 'force';
type SimNode = d3.SimulationNodeDatum;
type SimLink = d3.SimulationLinkDatum<SimNode>;
/** One link: `a` is fixed, the other end sits at `to`, having come from `from` (t = 0..1). */
interface EdgeState {
  a: number;
  from: number;
  to: number;
  t: number;
}

export interface NetView {
  svg: SVGSVGElement;
  setArea(w: number, h: number): void;
  /** Moves each link's second end to its new person, gliding over `ms`. */
  setEdges(edges: Edge[], ms: number): void;
  setMode(mode: Mode, ms: number): void;
  /** Lights the people at the chain's ends and the links between consecutive people on it. */
  setChain(ends: number[], path: number[]): void;
  /** The person nearest to (x, y) within a thumb's reach, or -1. */
  pick(x: number, y: number): number;
}

const REACH = 22;

export function createNetView(stage: Stage, parent: HTMLElement, base: Edge[]): NetView {
  const svg = d3.create('svg').attr('class', 'sw-net').style('touch-action', 'manipulation');
  parent.append(svg.node() as SVGSVGElement);
  const es: EdgeState[] = base.map(([a, b]) => ({ a, from: b, to: b, t: 1 }));
  const rx: number[] = new Array<number>(N).fill(0);
  const ry: number[] = new Array<number>(N).fill(0);
  const nodes: SimNode[] = d3.range(N).map(() => ({ x: 0, y: 0 }));
  let edgeIndex = new Map<number, number>();
  const index = (a: number, b: number): number => (a < b ? a * N + b : b * N + a);
  const reindex = (): void => {
    edgeIndex = new Map(es.map((s, e) => [index(s.a, s.to), e]));
  };
  reindex();
  let cx = 0;
  let cy = 0;
  let R = 0;
  let nodeR = 4;
  let mix = 0;
  let mode: Mode = 'ring';
  let ends: number[] = [];
  let onChain = new Set<number>();
  let chainEdges: number[] = [];

  const linkForce = d3.forceLink<SimNode, SimLink>([]);
  const fx = d3.forceX<SimNode>(0);
  const fy = d3.forceY<SimNode>(0);
  const charge = d3.forceManyBody<SimNode>();
  const collide = d3.forceCollide<SimNode>();
  const sim = stage.own(
    d3
      .forceSimulation(nodes)
      .alphaDecay(0.025)
      .force('link', linkForce)
      .force('charge', charge)
      .force('x', fx)
      .force('y', fy)
      .force('collide', collide)
      .on('tick', () => draw())
      .stop(),
  );

  const linksG = svg.append('g').attr('fill', 'none').attr('stroke-linecap', 'round');
  const chainG = svg.append('g').attr('fill', 'none').attr('stroke-linecap', 'round');
  const nodesG = svg.append('g');
  const links = linksG.selectAll<SVGPathElement, number>('path').data(d3.range(es.length)).join('path');
  let chainSel = chainG.selectAll<SVGPathElement, number>('path');
  const dots = nodesG.selectAll<SVGCircleElement, number>('circle').data(d3.range(N)).join('circle');

  const point = (i: number): [number, number] => {
    const nd = nodes[i];
    const x = rx[i] ?? 0;
    const y = ry[i] ?? 0;
    return [x + ((nd?.x ?? x) - x) * mix, y + ((nd?.y ?? y) - y) * mix];
  };

  /** A quadratic link whose control point is pulled toward the centre in proportion to its chord. */
  function linkPath(e: number): string {
    const s = es[e];
    if (!s) return '';
    const A = point(s.a);
    const f = point(s.from);
    const g = point(s.to);
    const B: [number, number] = [f[0] + (g[0] - f[0]) * s.t, f[1] + (g[1] - f[1]) * s.t];
    const mx = (A[0] + B[0]) / 2;
    const my = (A[1] + B[1]) / 2;
    const chord = Math.hypot(A[0] - B[0], A[1] - B[1]);
    const pull = (1 - mix) * 0.85 * Math.min(1, chord / (2 * R || 1));
    const path = d3.path();
    path.moveTo(A[0], A[1]);
    path.quadraticCurveTo(mx + (cx - mx) * pull, my + (cy - my) * pull, B[0], B[1]);
    return path.toString();
  }

  function draw(): void {
    links.attr('d', linkPath);
    chainSel.attr('d', linkPath);
    dots.attr('cx', (i) => point(i)[0]).attr('cy', (i) => point(i)[1]);
  }

  function style(): void {
    const isShortcut = (e: number): boolean => es[e]?.to !== base[e]?.[1];
    links
      .attr('stroke', (e) => (isShortcut(e) ? COLORS.shortcut : COLORS.lattice))
      .attr('stroke-width', (e) => (isShortcut(e) ? 1.7 : 1))
      .attr('stroke-opacity', (e) => (isShortcut(e) ? 0.95 : 0.5));
    linksG.attr('opacity', chainEdges.length ? 0.4 : 1);
    dots
      .attr('r', (i) => (ends.includes(i) ? nodeR * 1.7 : onChain.has(i) ? nodeR * 1.25 : nodeR))
      .attr('fill', (i) => (onChain.has(i) ? COLORS.chain : COLORS.node))
      .attr('stroke', (i) => (ends.includes(i) ? COLORS.shortcut : 'none'))
      .attr('stroke-width', 2.2);
  }

  function applyForces(): void {
    const reach = Math.max(7, R * 0.17);
    linkForce.distance(reach).strength(0.85);
    charge.strength(-Math.max(10, 0.028 * reach * reach));
    fx.x(cx).strength(0.07);
    fy.y(cy).strength(0.07);
    collide.radius(nodeR + 1.5);
  }

  function tweenTo(name: string, ms: number, step: (t: number) => void): d3.Transition<SVGSVGElement, unknown, null, undefined> {
    return d3
      .select(svg.node() as SVGSVGElement)
      .transition(name)
      .duration(ms)
      .tween(name, () => step);
  }

  style();
  const view: NetView = {
    svg: svg.node() as SVGSVGElement,
    setArea(w, h) {
      const [ocx, ocy, oR] = [cx, cy, R];
      cx = w / 2;
      cy = h / 2;
      R = Math.max(30, Math.min(w, h) / 2 - 14);
      nodeR = Math.max(2.6, Math.min(5, R / 26));
      svg.attr('width', w).attr('height', h).attr('viewBox', [0, 0, w, h]);
      nodes.forEach((nd, i) => {
        const angle = (i / N) * 2 * Math.PI - Math.PI / 2;
        rx[i] = cx + R * Math.cos(angle);
        ry[i] = cy + R * Math.sin(angle);
        if (oR > 0) {
          nd.x = cx + ((nd.x ?? cx) - ocx) * (R / oR);
          nd.y = cy + ((nd.y ?? cy) - ocy) * (R / oR);
        } else {
          nd.x = rx[i];
          nd.y = ry[i];
        }
      });
      applyForces();
      if (mode === 'force') sim.alpha(Math.max(sim.alpha(), 0.3)).restart();
      style();
      draw();
    },
    setEdges(edges, ms) {
      let moving = false;
      edges.forEach(([, b], e) => {
        const s = es[e];
        if (!s) return;
        s.from = s.to;
        s.t = 1;
        if (s.to !== b) {
          s.to = b;
          s.t = ms > 0 ? 0 : 1;
          moving = moving || ms > 0;
        }
      });
      reindex();
      linkForce.links(edges.map(([a, b]) => ({ source: a, target: b })));
      if (mode === 'force') sim.alpha(Math.max(sim.alpha(), 0.35)).restart();
      style();
      if (moving) {
        tweenTo('rewire', ms, (t) => {
          for (const s of es) if (s.from !== s.to) s.t = t;
          draw();
        });
      }
      draw();
    },
    setMode(next, ms) {
      if (next === mode) return;
      mode = next;
      if (next === 'force') {
        nodes.forEach((nd, i) => {
          nd.x = (rx[i] ?? cx) + (((i * 37) % 11) - 5) * 0.3;
          nd.y = (ry[i] ?? cy) + (((i * 17) % 11) - 5) * 0.3;
          nd.vx = 0;
          nd.vy = 0;
        });
        sim.alpha(0.9).restart();
      }
      const from = mix;
      const to = next === 'force' ? 1 : 0;
      tweenTo('mode', ms, (t) => {
        mix = from + (to - from) * d3.easeCubicInOut(t);
        draw();
      }).on('end', () => {
        if (mode === 'ring') sim.stop();
      });
    },
    setChain(nextEnds, path) {
      ends = nextEnds;
      onChain = new Set(path);
      chainEdges = [];
      for (let i = 1; i < path.length; i++) {
        const e = edgeIndex.get(index(path[i - 1] ?? 0, path[i] ?? 0));
        if (e !== undefined) chainEdges.push(e);
      }
      chainSel = chainG
        .selectAll<SVGPathElement, number>('path')
        .data(chainEdges, (e) => e)
        .join('path')
        .attr('stroke', COLORS.chain)
        .attr('stroke-width', 2.6);
      style();
      draw();
    },
    pick(x, y) {
      let best = -1;
      let bestD = REACH;
      for (let i = 0; i < N; i++) {
        const [px, py] = point(i);
        const d = Math.hypot(px - x, py - y);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    },
  };
  return view;
}
