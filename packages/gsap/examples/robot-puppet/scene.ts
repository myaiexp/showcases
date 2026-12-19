// Robot Puppet: the workshop backdrop, a dusk-blue wall with a pegboard, a shelf, a window and a lamp
import { COLOR } from './art.ts';
import { sv } from './svg.ts';

export function buildBackdrop(host: Element): SVGSVGElement {
  const svg = sv('svg', { class: 'wall', viewBox: '0 0 800 440', preserveAspectRatio: 'xMidYMin slice', 'aria-hidden': 'true' }, host);
  const defs = sv('defs', {}, svg);
  const wall = sv('linearGradient', { id: 'robot-puppet-wall', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  sv('stop', { offset: 0, 'stop-color': '#1d2b3a' }, wall);
  sv('stop', { offset: 1, 'stop-color': '#35505f' }, wall);
  const lamp = sv('radialGradient', { id: 'robot-puppet-lamp', cx: 0.5, cy: 0, r: 0.9 }, defs);
  sv('stop', { offset: 0, 'stop-color': COLOR.amber, 'stop-opacity': 0.42 }, lamp);
  sv('stop', { offset: 1, 'stop-color': COLOR.amber, 'stop-opacity': 0 }, lamp);
  const peg = sv('pattern', { id: 'robot-puppet-peg', width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, defs);
  sv('circle', { cx: 8, cy: 8, r: 1.6, fill: '#101a24', opacity: 0.55 }, peg);

  sv('rect', { width: 800, height: 440, fill: 'url(#robot-puppet-wall)' }, svg);
  // Lamp on a cord, with its pool of light on the wall
  sv('path', { d: 'M400 0 V46', stroke: '#0e1620', 'stroke-width': 3 }, svg);
  sv('ellipse', { cx: 400, cy: 150, rx: 330, ry: 260, fill: 'url(#robot-puppet-lamp)' }, svg);
  sv('path', { d: 'M372 74 C374 50 426 50 428 74 Z', fill: '#2a3846' }, svg);
  sv('ellipse', { cx: 400, cy: 74, rx: 29, ry: 5, fill: COLOR.amber }, svg);

  // Pegboard with hung tools
  sv('rect', { x: 52, y: 48, width: 208, height: 150, rx: 10, fill: '#2a3b4a' }, svg);
  sv('rect', { x: 52, y: 48, width: 208, height: 150, rx: 10, fill: 'url(#robot-puppet-peg)' }, svg);
  sv('path', { d: 'M92 74 V132', stroke: '#9fb0bd', 'stroke-width': 8, 'stroke-linecap': 'round' }, svg);
  sv('circle', { cx: 92, cy: 68, r: 13, fill: 'none', stroke: '#9fb0bd', 'stroke-width': 7 }, svg);
  sv('rect', { x: 134, y: 72, width: 14, height: 58, rx: 5, fill: COLOR.coral }, svg);
  sv('rect', { x: 128, y: 64, width: 26, height: 14, rx: 4, fill: '#cfd8df' }, svg);
  sv('path', { d: 'M188 80 L224 80 L216 100 L196 100 Z', fill: COLOR.amber }, svg);
  sv('rect', { x: 202, y: 100, width: 8, height: 40, rx: 3, fill: '#9fb0bd' }, svg);
  sv('circle', { cx: 120, cy: 168, r: 12, fill: 'none', stroke: COLOR.glowDeep, 'stroke-width': 5 }, svg);
  sv('circle', { cx: 176, cy: 168, r: 12, fill: 'none', stroke: COLOR.glowDeep, 'stroke-width': 5 }, svg);

  // Window with a moon and a few stars
  sv('rect', { x: 556, y: 44, width: 170, height: 146, rx: 14, fill: '#0f1b2a', stroke: '#2e4152', 'stroke-width': 8 }, svg);
  sv('path', { d: 'M641 44 V190 M556 117 H726', stroke: '#2e4152', 'stroke-width': 6 }, svg);
  sv('circle', { cx: 684, cy: 82, r: 15, fill: '#f4efe6' }, svg);
  sv('circle', { cx: 691, cy: 77, r: 13, fill: '#0f1b2a' }, svg);
  for (const [x, y] of [[586, 76], [612, 100], [668, 150], [702, 132], [592, 160]] as const) sv('circle', { cx: x, cy: y, r: 2, fill: '#cfeeff' }, svg);

  // Shelf with jars and a gear, under the window
  const shelf = sv('g', { transform: 'translate(236 14)' }, svg);
  sv('rect', { x: 330, y: 250, width: 140, height: 9, rx: 3, fill: '#4a3a30' }, shelf);
  sv('rect', { x: 346, y: 214, width: 26, height: 36, rx: 6, fill: '#7ed1c8', opacity: 0.55 }, shelf);
  sv('rect', { x: 380, y: 224, width: 22, height: 26, rx: 5, fill: COLOR.coral, opacity: 0.7 }, shelf);
  sv('circle', { cx: 438, cy: 232, r: 17, fill: 'none', stroke: '#9fb0bd', 'stroke-width': 8, 'stroke-dasharray': '7 5.4' }, shelf);
  sv('circle', { cx: 438, cy: 232, r: 9, fill: '#9fb0bd' }, shelf);
  return svg;
}
