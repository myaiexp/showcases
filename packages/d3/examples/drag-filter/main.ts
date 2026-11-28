// drag.filter and touchable
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

interface Card { x: number; y: number; c: string }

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
      const cw = Math.min(110, width / 3.4);
      const ch = Math.min(110, height / 2.2);
      const cards: Card[] = [{ x: 20, y: 30, c: '#4cc9f0' }, { x: width / 2 - cw / 2, y: height / 2 - ch / 2 + 10, c: '#f72585' }, { x: width - cw - 20, y: height - ch - 30, c: '#ffd60a' }];
      const g = svg.selectAll<SVGGElement, Card>('g').data(cards).join('g').attr('transform', (d) => `translate(${d.x},${d.y})`);
      g.append('rect').attr('width', cw).attr('height', ch).attr('rx', 8).attr('fill', (d) => d.c).attr('fill-opacity', 0.25).attr('stroke', (d) => d.c);
      g.append('rect').attr('class', 'handle').attr('width', cw).attr('height', 24).attr('rx', 8).attr('fill', (d) => d.c).style('cursor', 'grab');
      g.append('text').attr('x', cw / 2).attr('y', 16).attr('text-anchor', 'middle').attr('fill', '#111').attr('font-weight', 700).attr('font-size', 11).text('handle');
      g.append('text').attr('x', cw / 2).attr('y', ch / 2 + 16).attr('text-anchor', 'middle').attr('fill', 'currentColor').attr('font-size', 10).text('body: no drag');
      const note = svg.append('text').attr('x', 10).attr('y', height - 8).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      let anyButton = false;
      const behaviour = d3.drag<SVGGElement, Card>()
        // a filter returns true to let the press start a drag; the default is !event.ctrlKey && !event.button
        .filter((event: MouseEvent) => (anyButton || !event.button) && !event.ctrlKey && (event.target as Element).classList.contains('handle'))
        .on('start', function () { d3.select(this).raise().select('.handle').attr('cursor', 'grabbing'); })
        .on('drag', function (event, d) { d.x += event.dx; d.y += event.dy; d3.select(this).attr('transform', `translate(${d.x},${d.y})`); });
      g.call(behaviour);
      const setNote = (): void => void note.text(`filter: handle only${anyButton ? ', any mouse button' : ', primary button'}`);
      setNote();
      if (stage.bar) toggle(stage.bar, 'allow right and middle buttons', false, (v) => { anyButton = v; setNote(); });
      else {
        // a scripted drag would chase the card it moves (the target's own coordinates move with it),
        // so the card sways by the same update the drag listener makes
        const home = cards.map((c) => ({ ...c }));
        stage.own(d3.timer((t) => g.attr('transform', (d, i) => { d.x = home[i]!.x + 24 * Math.sin(t / 900 + i * 2); d.y = home[i]!.y + 16 * Math.cos(t / 700 + i); return `translate(${d.x},${d.y})`; })));
      }
    },
    { height: 340 },
  );

export default mount;
