// Inline Image Segments: image segments painted as data URLs in axis labels
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** A round badge with a letter, painted on a canvas and returned as a data URL. */
function badge(letter: string, color: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 40;
  canvas.height = 40;
  const c = canvas.getContext('2d')!;
  c.fillStyle = color;
  c.beginPath();
  c.arc(20, 20, 18, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'white';
  c.font = 'bold 22px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(letter, 20, 21);
  return canvas.toDataURL('image/png');
}

const BADGES: Record<string, string> = {
  Rust: badge('R', '#c4572d'),
  Go: badge('G', '#2d9cc4'),
  Zig: badge('Z', '#d99a1c'),
  Lua: badge('L', '#3b4f9f'),
};
const data = [
  { language: 'Rust', stars: 94 },
  { language: 'Go', stars: 120 },
  { language: 'Zig', stars: 41 },
  { language: 'Lua', stars: 33 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      axes: {
        x: {
          type: 'category',
          position: 'bottom',
          label: {
            formatter: ({ value }) => [
              { type: 'image', url: BADGES[String(value)] ?? '', width: 20, height: 20, verticalAlign: 'middle', backgroundFill: 'rgba(255,255,255,0.15)', cornerRadius: 10 },
              { text: ` ${String(value)}`, fontWeight: 'bold', verticalAlign: 'middle' },
            ],
          },
        },
        y: { type: 'number', position: 'left' },
      },
      series: [{ type: 'bar', xKey: 'language', yKey: 'stars', yName: 'Stars (k)' }],
    }),
  );
  return stage.dispose;
}
