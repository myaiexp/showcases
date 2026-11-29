// pathContext: d3-shape draws into a recording context, cm.path draws the commands
import * as cm from 'charmingjs';
import { curveBasis, curveCardinal, curveLinear, curveMonotoneX, curveStep, line, type CurveFactory } from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const CURVES: { name: string; curve: CurveFactory; color: string }[] = [
  { name: 'curveLinear', curve: curveLinear, color: '#6b7280' },
  { name: 'curveStep', curve: curveStep, color: '#ff8fab' },
  { name: 'curveMonotoneX', curve: curveMonotoneX, color: '#4cc9f0' },
  { name: 'curveCardinal', curve: curveCardinal, color: '#ffd166' },
  { name: 'curveBasis', curve: curveBasis, color: '#06d6a0' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const n = 9;
  stage.loop((t) => {
    const points: [number, number][] = Array.from({ length: n }, (_, i) => [
      40 + (i / (n - 1)) * (width - 80),
      height * 0.5 + Math.sin(i * 1.3 + t * 1.2) * height * 0.28 * Math.cos(i * 0.5 - t * 0.4),
    ]);
    root.append(cm.clear, { fill: '#0d0f14' });
    root.data(CURVES).append(cm.path, {
      d: ({ curve }: (typeof CURVES)[number]) => {
        const context = cm.pathContext();
        // d3 writes moveTo/lineTo/bezierCurveTo calls; the context records them.
        line().curve(curve).context(context as unknown as CanvasRenderingContext2D)(points);
        return context.toArray();
      },
      fill: 'transparent',
      stroke: ({ color }: (typeof CURVES)[number]) => color,
      strokeWidth: 2.5,
    });
    root.data(points).append(cm.circle, { x: (p: [number, number]) => p[0], y: (p: [number, number]) => p[1], r: 3.5, fill: '#ffffff' });
    root.data(CURVES).append(cm.text, {
      text: (c: (typeof CURVES)[number]) => c.name.slice(5),
      x: (_: unknown, i: number) => 12 + i * (width / 5),
      y: 16,
      fontSize: stage.preview ? 10 : 13,
      fontFamily: 'monospace',
      fill: (c: (typeof CURVES)[number]) => c.color,
    });
    root.render();
  }, stage.preview ? 20 : 40);

  return stage.dispose;
};

export default mount;
