// A function that draws into any CanvasPath
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

interface Ctx { moveTo(x: number, y: number): void; lineTo(x: number, y: number): void; closePath(): void }

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const half = Math.floor(width / 2);
      const svg = d3.create('svg').attr('width', half).attr('height', height).attr('viewBox', [0, 0, half, height]).style('display', 'inline-block');
      stage.root.style.display = 'flex';
      stage.root.append(svg.node()!);
      const cv = document.createElement('canvas');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = (width - half) * dpr;
      cv.height = height * dpr;
      cv.style.width = `${width - half}px`;
      cv.style.height = `${height}px`;
      const context = cv.getContext('2d')!;
      context.scale(dpr, dpr);
      stage.root.append(cv);

      // A hypotrochoid: one function, any target with moveTo / lineTo / closePath.
      function spiro(c: Ctx, cx: number, cy: number, R: number, k: number, n: number): void {
        const r = R / k, d = r * 0.9;
        const pts = d3.range(0, 2 * Math.PI * n + 0.01, 0.03).map((t) => [cx + ((R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t)) * 0.62, cy + ((R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t)) * 0.62] as const);
        pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.closePath();
      }
      const shape = svg.append('path').attr('fill', '#4c9be8').attr('fill-opacity', 0.15).attr('stroke', '#4c9be8').attr('stroke-width', 1.5);
      const len = svg.append('text').attr('x', 6).attr('y', height - 6).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 9 : 11).attr('font-family', 'ui-monospace, monospace');
      svg.append('text').attr('x', 6).attr('y', 14).attr('fill', '#4c9be8').attr('font-size', stage.preview ? 9 : 12).attr('font-family', 'ui-monospace, monospace').text('d3.path() → <path d>');
      let k = 3.5;

      function draw(): void {
        const R = Math.min(half, height) / 2 - 6;
        const p = d3.path();
        spiro(p, half / 2, height / 2, R, k, 7);
        const d = p.toString();
        shape.attr('d', d);
        len.text(`${d.length.toLocaleString()} characters`);
        context.clearRect(0, 0, width - half, height);
        context.beginPath();
        spiro(context, (width - half) / 2, height / 2, R, k, 7);
        context.fillStyle = 'rgba(233,196,106,0.15)';
        context.fill();
        context.strokeStyle = '#e9c46a';
        context.lineWidth = 1.5;
        context.stroke();
        context.fillStyle = '#e9c46a';
        context.font = `${stage.preview ? 9 : 12}px ui-monospace, monospace`;
        context.fillText('CanvasRenderingContext2D', 6, 14);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'ratio k', [2.2, 9, 0.05], k, (v) => ((k = v), draw()));
      else stage.every(100, (i) => ((k = 3 + 2.5 * (0.5 + 0.5 * Math.sin(i / 14))), draw()));
    },
    { height: 380 },
  );

export default mount;
