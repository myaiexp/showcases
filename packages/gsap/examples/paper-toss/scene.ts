// Paper Toss scene: the SVG stage, its drawing layers (the ball moves between them) and the props in them
import { sv } from './art.ts';
import { buildBall, buildBin, buildFan, buildWisps, type BallArt, type Bin, type Fan } from './props.ts';

export type LayerName = 'behind' | 'mid' | 'front';

export interface Scene {
  svg: SVGSVGElement;
  backdrop: SVGGElement;
  bin: Bin;
  fan: Fan;
  ball: BallArt;
  shadow: SVGGElement;
  trail: SVGCircleElement[];
  wispG: SVGGElement;
  wisps: SVGPathElement[];
  layers: Record<LayerName, SVGGElement>;
  /** Moves the ball to the layer, if it is not in it already: behind the bin, inside its rim, or in front of it. */
  setLayer(name: LayerName): void;
}

export const TRAIL_DOTS = 6;

export function buildScene(host: HTMLElement, interactive: boolean): Scene {
  const svg = sv('svg', { class: 'room', width: '100%', height: '100%', preserveAspectRatio: 'none' }, host);
  const backdrop = sv('g', {}, svg);
  const floor = sv('g', {}, svg);
  const wispG = sv('g', {}, svg);
  const behind = sv('g', {}, svg);
  const binBack = sv('g', {}, svg);
  const mid = sv('g', {}, svg);
  const binFront = sv('g', {}, svg);
  const front = sv('g', {}, svg);

  const fan = buildFan(sv('g', { class: 'fan' }, floor));
  const shadow = sv('g', {}, floor);
  sv('ellipse', { rx: 15, ry: 5, fill: '#1a0e06', 'fill-opacity': 0.5 }, shadow);
  const wisps = buildWisps(wispG, 5);
  const bin = buildBin(binBack, binFront);

  const trail: SVGCircleElement[] = [];
  for (let i = 0; i < TRAIL_DOTS; i++) trail.push(sv('circle', { r: 3, fill: '#f4efe2', opacity: 0 }, front));
  const ball = buildBall(sv('g', { class: 'ball', style: interactive ? 'cursor: grab; touch-action: none' : '' }, front)); // a flick on the ball must not scroll the page

  const layers = { behind, mid, front };
  let at: LayerName = 'front';
  return {
    svg,
    backdrop,
    bin,
    fan,
    ball,
    shadow,
    trail,
    wispG,
    wisps,
    layers,
    setLayer(name) {
      if (name === at) return;
      at = name;
      layers[name].append(ball.ball);
    },
  };
}
