// Pattern fills painted on a canvas: an HTMLCanvasElement as each slice's repeating image
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

type Paint = (g: CanvasRenderingContext2D, s: number) => void;

// Four tiles, each drawn with the canvas 2D API: dots, cross-hatch, waves and checks.
const tiles: Paint[] = [
  (g, s) => {
    g.beginPath();
    g.arc(s / 2, s / 2, s / 5, 0, Math.PI * 2);
    g.fill();
  },
  (g, s) => {
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(s, s);
    g.moveTo(s, 0);
    g.lineTo(0, s);
    g.stroke();
  },
  (g, s) => {
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, s / 2);
    g.bezierCurveTo(s / 4, 0, (3 * s) / 4, s, s, s / 2);
    g.stroke();
  },
  (g, s) => {
    g.fillRect(0, 0, s / 2, s / 2);
    g.fillRect(s / 2, s / 2, s / 2, s / 2);
  },
];
const colors = ['#4ea1ff', '#f4bb51', '#ff7aa8', '#7cff6b'];

function tile(i: number): HTMLCanvasElement {
  const s = 12;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = s;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#18181b';
  g.fillRect(0, 0, s, s);
  g.fillStyle = g.strokeStyle = colors[i % colors.length]!;
  tiles[i % tiles.length]!(g, s);
  return canvas;
}

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const rows = await csv('seattle-weather.csv');
    const kinds = ['sun', 'rain', 'drizzle', 'fog'];
    const data = kinds.map((weather) => ({ weather, days: rows.filter((d) => d.weather === weather).length }));
    const images = new Map(kinds.map((k, i) => [k, tile(i)]));

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'interval',
      data,
      coordinate: { type: 'theta', innerRadius: 0.35 },
      transform: [{ type: 'stackY' }],
      encode: { y: 'days', color: 'weather' },
      scale: { color: { domain: kinds, range: colors } },
      style: { fill: (d: any) => ({ image: images.get(d.weather), repetition: 'repeat' }), stroke: '#e4e4e7', lineWidth: 1 },
      labels: [{ text: 'weather', fill: '#fff', fontWeight: 'bold', fontSize: stage.preview ? 9 : 13, stroke: '#18181b', lineWidth: 3 }],
      legend: false,
    });
    await chart.render();
  });

export default mount;
