// Bubble Markers and Labels: shape, fill, stroke and labelKey on bubbles
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const rand = seeded(14);
const make = (names: string[]) => names.map((name) => ({ name, height: Math.round(150 + rand() * 40), weight: Math.round(45 + rand() * 45), age: Math.round(18 + rand() * 40) }));
const males = make(['Al', 'Bo', 'Cy', 'Di', 'Ed', 'Fy', 'Gus', 'Hal']);
const females = make(['Ana', 'Bea', 'Cat', 'Dot', 'Eve', 'Fay', 'Gia', 'Hope']);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      series: [
        { type: 'bubble', data: males, title: 'Male', xKey: 'height', yKey: 'weight', sizeKey: 'age', sizeName: 'Age', shape: 'square', fill: '#5aa9ffb5', stroke: '#9ad1ff' },
        { type: 'bubble', data: females, title: 'Female', xKey: 'height', yKey: 'weight', sizeKey: 'age', sizeName: 'Age', labelKey: 'name', label: { enabled: true }, fill: '#e36f6ab5', stroke: '#9f4e4a' },
      ],
      axes: {
        x: { type: 'number', position: 'bottom', title: { text: 'Height (cm)' } },
        y: { type: 'number', position: 'left', title: { text: 'Weight (kg)' } },
      },
    }),
  );
  return stage.dispose;
}
