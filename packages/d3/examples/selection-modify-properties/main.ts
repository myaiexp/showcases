// Modifying: attr, style, property, classed, text, html
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const panel = d3.select(stage.root).append('div').attr('class', 'sel-panel');
      const code = panel.append('pre').attr('class', 'sel-code');
      const title = panel.append('h3').text('Heading');
      const swatch = panel.append('div').attr('class', 'sel-swatch');
      const row = panel.append('label').attr('class', 'sel-row');
      const check = row.append('input').attr('type', 'checkbox');
      row.append('span').text('a checkbox');
      const field = panel.append('input').attr('type', 'text').attr('class', 'sel-field').attr('placeholder', 'type here');
      const svg = panel.append('svg').attr('width', 200).attr('height', 14);
      const meter = svg.append('rect').attr('height', 14).attr('width', 20).attr('rx', 3).attr('fill', '#4cc9f0');

      const steps: [string, () => void][] = [
        ['swatch.style("background", "#f72585")', () => swatch.style('background', '#f72585')],
        ['swatch.style("border-radius", "50%", "important")', () => swatch.style('border-radius', '50%', 'important')],
        ['swatch.classed("glow", true)', () => swatch.classed('glow', true)],
        ['check.property("checked", true)', () => check.property('checked', true)],
        ['field.property("value", "hello, d3")', () => field.property('value', 'hello, d3')],
        ['title.text("<b>text</b> is escaped")', () => title.text('<b>text</b> is escaped')],
        ['title.html("<i>html</i> is parsed")', () => title.html('<i>html</i> is parsed')],
        ['meter.attr("width", 190)', () => meter.attr('width', 190)],
        ['swatch.classed("glow", false).style("background", null)', () => swatch.classed('glow', false).style('background', null)],
        ['swatch.style("border-radius", null)', () => swatch.style('border-radius', null)],
        ['check.property("checked", false)', () => check.property('checked', false)],
        ['field.property("value", "")', () => field.property('value', '')],
        ['title.text("Heading")', () => title.text('Heading')],
        ['meter.attr("width", 20)', () => meter.attr('width', 20)],
      ];
      let i = 0;
      const next = (): void => {
        const [text, fn] = steps[i++ % steps.length]!;
        fn();
        code.text(text);
      };
      if (stage.bar) button(stage.bar, 'next call', next);
      next();
      stage.every(stage.preview ? 900 : 1700, next);
    },
    { height: 330 },
  );

export default mount;
