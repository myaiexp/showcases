// The five path builders, each producing the d attribute of an SVG <path>
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const { width, height } = stage;
  const holder = stage.show(document.createElement('div'));
  holder.style.cssText = `width:${width}px;height:${height}px`;
  const cell = width / 5;
  const r = cell * 0.36;
  const cy = height * 0.45;

  stage.loop((t) => {
    const k = 0.8 + 0.2 * Math.sin(t * 2.2);
    const c = (i: number): number => cell * (i + 0.5);
    const shapes = [
      { name: 'pathLine', color: '#4cc9f0', d: cm.pathLine(c(0) - r, cy + r * k, c(0) + r, cy - r * k) },
      { name: 'pathCircle', color: '#ffd166', d: cm.pathCircle(c(1), cy, r * k) },
      { name: 'pathRect', color: '#ff8fab', d: cm.pathRect(c(2) - r * k, cy - r * 0.7, 2 * r * k, 1.4 * r) },
      { name: 'pathEllipse', color: '#06d6a0', d: cm.pathEllipse(c(3), cy, r, r * 0.55 * k) },
      {
        name: 'pathPolygon',
        color: '#c8a2ff',
        d: cm.pathPolygon([
          [c(4), cy - r * k],
          [c(4) + r, cy + r * 0.8],
          [c(4) - r, cy + r * 0.8],
        ]),
      },
    ];
    holder.replaceChildren(cm.svg`<svg ${{ width, height }}>
      <path ${{ data: shapes, d: (s: (typeof shapes)[number]) => s.d, fill: 'none', stroke: (s: (typeof shapes)[number]) => s.color, stroke_width: 2.5, stroke_linejoin: 'round' }}/>
      <text ${{
        data: shapes,
        x: (_: unknown, i: number) => c(i),
        y: height * 0.85,
        text_anchor: 'middle',
        fill: '#9aa4b2',
        font_size: width < 400 ? 9 : 12,
        font_family: 'ui-monospace, monospace',
        textContent: (s: (typeof shapes)[number]) => s.name.slice(4),
      }}/>
    </svg>`);
  }, stage.preview ? 15 : 30);

  return stage.dispose;
};

export default mount;
