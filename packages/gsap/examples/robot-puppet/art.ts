// Robot Puppet: the palette and the gradient defs shared by the robot and its backdrop
import { sv } from './svg.ts';

export const COLOR = {
  shell: '#f4efe6',
  shellMid: '#dcd3c4',
  shellDark: '#b3a793',
  metal: '#5a6773',
  metalDark: '#36424d',
  screen: '#12212a',
  glow: '#7ff5e3',
  glowDeep: '#34bfb5',
  coral: '#ff7a59',
  coralDark: '#d8553a',
  amber: '#ffc24a',
} as const;

let counter = 0;

/** Gradient ids carry a per-mount suffix so two mounted copies on one page never share a defs block. */
export function makeDefs(svg: SVGSVGElement): Record<'shell' | 'shade' | 'metal' | 'coral' | 'amber' | 'tip', string> {
  const n = ++counter;
  const id = (k: string): string => `robot-puppet-${k}-${n}`;
  const defs = sv('defs', {}, svg);
  const lin = (k: string, x2: number, y2: number, stops: [number, string, number?][]): void => {
    const g = sv('linearGradient', { id: id(k), x1: 0, y1: 0, x2, y2 }, defs);
    for (const [o, c, a] of stops) sv('stop', { offset: o, 'stop-color': c, 'stop-opacity': a ?? 1 }, g);
  };
  lin('shell', 1, 1, [[0, '#fffdf8'], [0.55, COLOR.shell], [1, COLOR.shellMid]]);
  lin('shade', 0, 1, [[0.45, '#7a6a55', 0], [1, '#7a6a55', 0.32]]);
  lin('metal', 1, 0, [[0, '#7d8b97'], [1, COLOR.metalDark]]);
  lin('coral', 0, 1, [[0, '#ff9a7a'], [1, COLOR.coralDark]]);
  const rad = (k: string, stops: [number, string][]): void => {
    const g = sv('radialGradient', { id: id(k), cx: 0.4, cy: 0.35, r: 0.7 }, defs);
    for (const [o, c] of stops) sv('stop', { offset: o, 'stop-color': c }, g);
  };
  rad('amber', [[0, '#fff3c4'], [0.55, COLOR.amber], [1, '#e38a1d']]);
  rad('tip', [[0, '#ffe2d8'], [0.5, COLOR.coral], [1, COLOR.coralDark]]);
  return {
    shell: `url(#${id('shell')})`,
    shade: `url(#${id('shade')})`,
    metal: `url(#${id('metal')})`,
    coral: `url(#${id('coral')})`,
    amber: `url(#${id('amber')})`,
    tip: `url(#${id('tip')})`,
  };
}
