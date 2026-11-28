// The docs' blank chart built one call at a time, looping through the steps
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
      const marginTop = 28, marginRight = 20, marginBottom = 30, marginLeft = 40;

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);

      // Declare the x (horizontal position) scale, then the y (vertical position) scale.
      const x = d3.scaleUtc().domain([new Date('2023-01-01'), new Date('2024-01-01')]).range([marginLeft, width - marginRight]);
      const y = d3.scaleLinear().domain([0, 100]).range([height - marginBottom, marginTop]);

      const caption = svg.append('text').attr('x', marginLeft).attr('y', 16).attr('fill', '#e9c46a').attr('font-size', stage.preview ? 10 : 14).attr('font-family', 'ui-monospace, monospace');
      const frame = svg.append('rect').attr('x', marginLeft).attr('y', marginTop).attr('width', width - marginLeft - marginRight).attr('height', height - marginTop - marginBottom).attr('fill', 'none').attr('stroke', '#3a4a60').attr('stroke-dasharray', '4 3').attr('opacity', 0);
      const gx = svg.append('g').attr('transform', `translate(0,${height - marginBottom})`).attr('opacity', 0);
      const gy = svg.append('g').attr('transform', `translate(${marginLeft},0)`).attr('opacity', 0);

      const steps: { text: string; run: () => void }[] = [
        { text: 'd3.create("svg")', run: () => frame.transition().attr('opacity', 1) },
        { text: 'x = d3.scaleUtc().range(…)', run: () => frame.attr('stroke', '#4c9be8') },
        { text: 'g.call(d3.axisBottom(x))', run: () => { gx.call(d3.axisBottom(x).ticks(stage.preview ? 3 : 10)); gx.transition().duration(500).attr('opacity', 1); } },
        { text: 'y = d3.scaleLinear().range(…)', run: () => frame.attr('stroke', '#e9c46a') },
        { text: 'g.call(d3.axisLeft(y))', run: () => { gy.call(d3.axisLeft(y)); gy.transition().duration(500).attr('opacity', 1); } },
        { text: 'svg.node()', run: () => frame.transition().duration(500).attr('opacity', 0.15) },
      ];
      let i = 0;
      const next = (): void => {
        if (i === steps.length) {
          i = 0;
          for (const s of [frame, gx, gy]) s.transition().duration(300).attr('opacity', 0);
          frame.attr('stroke', '#3a4a60');
          caption.text('');
          return;
        }
        const step = steps[i++]!;
        caption.text(`${i}. ${step.text}`);
        step.run();
      };
      next();
      stage.every(stage.preview ? 900 : 1500, next);
      if (stage.bar) button(stage.bar, 'Next step', next);
    },
    { height: 400 },
  );

export default mount;
