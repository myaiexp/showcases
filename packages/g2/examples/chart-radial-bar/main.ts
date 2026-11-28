// Radial bar chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'interval',
        data: [
          { question: 'Taiwan Relations', percent: 0.21, odd: 0 },
          { question: 'Growing Military Power', percent: 0.47, odd: 1 },
          { question: 'Global Environment', percent: 0.49, odd: 0 },
          { question: 'Trade Deficit', percent: 0.52, odd: 1 },
          { question: 'Human Rights Policy', percent: 0.53, odd: 0 },
          { question: 'Cyber Attacks', percent: 0.54, odd: 1 },
          { question: 'American Jobs', percent: 0.6, odd: 0 },
          { question: 'Holding US Debt', percent: 0.67, odd: 1 },
        ],
        coordinate: { type: 'radial', innerRadius: 0.2 },
        encode: { x: 'question', y: 'percent', color: 'odd' },
        scale: { color: { range: ['#e0457b', '#f08aa8'] }, y: { domain: [0, 1] } },
        style: { radiusTopLeft: 4, radiusTopRight: 4 },
        labels: stage.preview ? [] : [{ text: 'percent', position: 'inside', fontWeight: 'bold', fill: '#fff', fontSize: 10, formatter: '.0%' }],
        axis: { x: stage.preview ? { label: false } : { label: { autoRotate: true, autoEllipsis: true, style: { fontSize: 9 } } }, y: { label: false, grid: false } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
