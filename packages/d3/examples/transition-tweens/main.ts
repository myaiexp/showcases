// Tweens: attrTween, styleTween and textTween
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3
        .create('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [0, 0, width, height])
        .attr('font-family', 'system-ui, sans-serif')
        .attr('font-size', stage.preview ? 10 : 12);
      stage.root.append(svg.node()!);
      const R = Math.min(width, height) / 2 - 20;
      const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);
      const arc = d3.arc().innerRadius(R * 0.72).outerRadius(R).cornerRadius(6).startAngle(0);
      g.append('path').attr('fill', '#ffffff12').attr('d', arc({ endAngle: 2 * Math.PI } as d3.DefaultArcObject));
      const ring = g.append('path').attr('fill', '#4cc9f0');
      const num = g.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').attr('fill', '#fff').attr('font-weight', 700).attr('font-size', R * 0.38).attr('font-variant-numeric', 'tabular-nums').text('0');
      const note = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#9aa3b2').attr('font-size', 11);
      const format = d3.format(',.0f');
      let from = { angle: 0, value: 0, color: '#4cc9f0' };
      const colors = ['#4cc9f0', '#f72585', '#ffd60a', '#80ed99', '#b5179e'];
      let k = 0;
      function go(): void {
        const to = { angle: (0.2 + 0.8 * ((k * 0.37) % 1)) * 2 * Math.PI, value: 100 + Math.round(((k * 7919) % 9000)), color: colors[++k % colors.length]! };
        const t = g.transition().duration(1600).ease(d3.easeCubicInOut);
        ring.transition(t as never).attrTween('d', () => { const i = d3.interpolate(from.angle, to.angle); return (u) => arc({ endAngle: i(u) } as d3.DefaultArcObject) ?? ''; })
          .styleTween('fill', () => d3.interpolateLab(from.color, to.color));
        num.transition(t as never).textTween(() => { const i = d3.interpolateRound(from.value, to.value); return (u) => format(i(u)); });
        note.text('attrTween("d") · styleTween("fill", interpolateLab) · textTween(interpolateRound)');
        from = to;
      }
      go();
      if (stage.bar) button(stage.bar, 'tween to new values', go);
      stage.every(2200, go);
    },
    { height: 360 },
  );

export default mount;
