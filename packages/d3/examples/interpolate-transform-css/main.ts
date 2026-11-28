// HTML tiles moved by interpolateTransformCss, each with a different rotation
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const tile = stage.preview ? 36 : 64;
      const rots = [[20, '#4c9be8'], [200, '#e9c46a'], [-160, '#4cc9a0'], [340, '#e76f51']] as const;
      const host = d3.select(stage.root).append('div').style('position', 'relative').style('width', `${width}px`).style('height', `${height}px`);
      const lane = (height - 30) / rots.length;
      const pw = width - tile - 16;
      host.append('div').style('position', 'absolute').style('left', '8px').style('top', '6px').style('font', `${stage.preview ? 10 : 12}px ui-monospace, monospace`).style('color', '#9db4d0').text('interpolateTransformCss');
      const tiles = host.selectAll('div.tile').data(rots).join('div').attr('class', 'tile')
        .style('position', 'absolute').style('left', '8px').style('top', (_, i) => `${24 + i * lane + (lane - tile) / 2}px`)
        .style('width', `${tile}px`).style('height', `${tile}px`).style('border-radius', '8px').style('background', (d) => d[1])
        .style('color', '#0b0f14').style('font', '600 11px ui-monospace, monospace').style('display', 'grid').style('place-items', 'center')
        .text((d) => `${d[0]}°`);
      const fns = rots.map(([deg]) => d3.interpolateTransformCss('translate(0px, 0px) rotate(0deg) scale(1)', `translate(${pw}px, 0px) rotate(${deg}deg) scale(0.6)`));
      const at = (t: number): void => void tiles.style('transform', (_, i) => fns[i]!(t));
      at(0);
      if (stage.bar) slider(stage.bar, 't', [0, 1, 0.005], 0, at);
      else stage.own(d3.timer((ms) => at(d3.easeCubicInOut(0.5 - 0.5 * Math.cos(ms / 1000)))));
    },
    { height: 300 },
  );

export default mount;
