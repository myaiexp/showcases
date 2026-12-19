// Robot Puppet: Moxie drawn in SVG as nested groups, each limb segment a group that turns about its joint
import { COLOR, makeDefs } from './art.ts';
import { MOUTH } from './mouths.ts';
import { sv } from './svg.ts';

export interface Rig {
  svg: SVGSVGElement;
  shadow: SVGGElement;
  root: SVGGElement;
  breath: SVGGElement;
  head: SVGGElement;
  screen: SVGRectElement;
  antKick: SVGGElement;
  antIdle: SVGGElement;
  tipGlow: SVGCircleElement;
  chest: SVGGElement;
  chestGlow: SVGCircleElement;
  upperL: SVGGElement;
  lowerL: SVGGElement;
  upperR: SVGGElement;
  lowerR: SVGGElement;
  legL: SVGGElement;
  legR: SVGGElement;
  blink: SVGGElement[];
  lids: SVGGElement[];
  pupils: SVGGElement[];
  mouth: SVGPathElement;
  zees: SVGTextElement[];
  thought: SVGGElement;
  dots: SVGCircleElement[];
}

type P = Record<string, string | number>;

export function buildRig(host: Element): Rig {
  const svg = sv('svg', { class: 'bot', viewBox: '0 0 400 420', preserveAspectRatio: 'xMidYMax meet', role: 'img', 'aria-label': 'Moxie the robot' }, host);
  const g = makeDefs(svg);
  const gr = (parent: Element, attrs: P = {}): SVGGElement => sv('g', attrs, parent);
  const rect = (parent: Element, x: number, y: number, w: number, h: number, rx: number, fill: string, extra: P = {}): SVGRectElement =>
    sv('rect', { x, y, width: w, height: h, rx, fill, ...extra }, parent);

  const shadow = gr(svg, { class: 'shadow' });
  sv('ellipse', { cx: 200, cy: 394, rx: 86, ry: 11, fill: '#0b1218', opacity: 0.38 }, shadow);
  sv('ellipse', { cx: 200, cy: 394, rx: 54, ry: 6.5, fill: '#0b1218', opacity: 0.35 }, shadow);
  const zeeLayer = gr(svg);
  const root = gr(svg, { 'data-bot': '' });

  // Legs: a hip-turned group each, foot inside it
  const leg = (hx: number): SVGGElement => {
    const l = gr(root);
    rect(l, hx - 12, 314, 24, 52, 10, g.metal);
    rect(l, hx - 26, 362, 52, 27, 13.5, g.coral);
    rect(l, hx - 20, 365, 34, 7, 3.5, '#fff', { opacity: 0.28 });
    return l;
  };
  const legL = leg(172);
  const legR = leg(228);

  const breath = gr(root);
  rect(breath, 186, 198, 28, 20, 6, COLOR.metalDark);
  // Arms sit behind the head and in front of the torso: shoulder, upper arm, elbow, forearm, mitten
  rect(breath, 140, 210, 120, 114, 38, g.shell);
  rect(breath, 140, 210, 120, 114, 38, g.shade);
  sv('path', { d: 'M152 232 C150 262 152 290 160 308', fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.55 }, breath);
  for (const y of [300, 308, 316]) sv('path', { d: `M178 ${y} H222`, stroke: COLOR.shellDark, 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.7 }, breath);
  const chest = gr(breath);
  rect(chest, 175, 243, 50, 38, 13, COLOR.metalDark);
  const chestGlow = sv('circle', { cx: 200, cy: 262, r: 19, fill: COLOR.amber, opacity: 0.3 }, chest);
  sv('circle', { cx: 200, cy: 262, r: 11, fill: g.amber }, chest);

  const arm = (sx: number, side: 1 | -1): [SVGGElement, SVGGElement] => {
    const upper = gr(breath);
    const lower = gr(upper);
    rect(upper, sx - 9, sy(0) - 6, 18, 52, 9, g.metal);
    sv('circle', { cx: sx, cy: sy(0), r: 13, fill: COLOR.metalDark }, upper);
    sv('circle', { cx: sx, cy: sy(0), r: 5, fill: g.coral }, upper);
    rect(lower, sx - 8, sy(40) - 4, 16, 46, 8, g.shell);
    rect(lower, sx - 8, sy(40) - 4, 16, 46, 8, g.shade);
    sv('circle', { cx: sx, cy: sy(40), r: 9.5, fill: COLOR.metalDark }, lower);
    sv('ellipse', { cx: sx - side * 10, cy: sy(76), rx: 5, ry: 7, fill: g.coral, transform: `rotate(${side * 25} ${sx - side * 10} ${sy(76)})` }, lower);
    sv('circle', { cx: sx, cy: sy(80), r: 13, fill: g.coral }, lower);
    sv('circle', { cx: sx - 4, cy: sy(75), r: 4, fill: '#fff', opacity: 0.35 }, lower);
    return [upper, lower];
  };
  const sy = (dy: number): number => 236 + dy;
  const [upperL, lowerL] = arm(140, 1);
  const [upperR, lowerR] = arm(260, -1);

  // Head: antenna (kick group around an idle group), ears, shell, screen with eyes, mouth and cheeks
  const head = gr(breath);
  const antKick = gr(head);
  const antIdle = gr(antKick);
  sv('path', { d: 'M200 82 V48', stroke: COLOR.metal, 'stroke-width': 5, 'stroke-linecap': 'round' }, antIdle);
  const tipGlow = sv('circle', { cx: 200, cy: 40, r: 19, fill: COLOR.coral, opacity: 0.32 }, antIdle);
  sv('circle', { cx: 200, cy: 40, r: 9, fill: g.tip }, antIdle);
  rect(head, 189, 76, 22, 12, 5, COLOR.metalDark);
  rect(head, 105, 120, 20, 48, 10, g.coral);
  rect(head, 275, 120, 20, 48, 10, g.coral);
  rect(head, 118, 80, 164, 128, 54, g.shell);
  rect(head, 118, 80, 164, 128, 54, g.shade);
  sv('path', { d: 'M138 112 C146 92 172 85 198 86', fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.7 }, head);
  const screen = rect(head, 134, 98, 132, 94, 38, COLOR.screen, { stroke: '#2b3d49', 'stroke-width': 4 });
  sv('path', { d: 'M150 116 C172 102 214 100 244 108 C220 114 182 118 152 136 Z', fill: '#fff', opacity: 0.07 }, head);
  for (const cx of [152, 248]) sv('ellipse', { cx, cy: 160, rx: 9, ry: 5.5, fill: COLOR.coral, opacity: 0.34 }, head);

  const blink: SVGGElement[] = [];
  const lids: SVGGElement[] = [];
  const pupils: SVGGElement[] = [];
  for (const cx of [176, 224]) {
    const b = gr(head);
    const lid = gr(b);
    sv('ellipse', { cx, cy: 132, rx: 20, ry: 22, fill: COLOR.glow, opacity: 0.16 }, lid);
    sv('ellipse', { cx, cy: 132, rx: 15, ry: 17, fill: '#ecfffb' }, lid);
    const p = gr(lid);
    sv('circle', { cx, cy: 132, r: 8.5, fill: '#0f3340' }, p);
    sv('circle', { cx: cx + 3, cy: 129, r: 2.8, fill: '#fff' }, p);
    blink.push(b);
    lids.push(lid);
    pupils.push(p);
  }
  const mouthG = gr(head, { transform: 'translate(200 168)' });
  const mouth = sv('path', { d: MOUTH.neutral, fill: '#0a171d', stroke: COLOR.glow, 'stroke-width': 3.2, 'stroke-linejoin': 'round' }, mouthG);

  // Pooled extras that float above the character: three Z letters and a thought cloud with three dots
  const zees = [0, 1, 2].map((i) => {
    const t = sv('text', { 'text-anchor': 'middle', 'font-size': 24 - i * 3, 'font-weight': 800, fill: '#cfeeff', opacity: 0 }, zeeLayer);
    t.textContent = 'Z';
    return t;
  });
  const thought = gr(svg, { opacity: 0 });
  sv('circle', { cx: 112, cy: 86, r: 3.5, fill: '#fff', opacity: 0.9 }, thought);
  sv('circle', { cx: 101, cy: 72, r: 5.5, fill: '#fff', opacity: 0.9 }, thought);
  sv('ellipse', { cx: 76, cy: 42, rx: 38, ry: 22, fill: '#fff', opacity: 0.94 }, thought);
  const dots = [58, 76, 94].map((cx) => sv('circle', { cx, cy: 42, r: 4.5, fill: COLOR.metal }, thought));

  return { svg, shadow, root, breath, head, screen, antKick, antIdle, tipGlow, chest, chestGlow, upperL, lowerL, upperR, lowerR, legL, legR, blink, lids, pupils, mouth, zees, thought, dots };
}
