// Field Dot Notation: nested keys by default, literal dotted names when suppressed
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Left: nested objects. Right: field names that contain a dot.' });
  const [left, right] = stage.split(2);

  // 'user.name' walks into the nested object.
  stage.own(
    AgCharts.create({
      ...stage.options,
      container: left!,
      title: { text: 'Nested: user.name' },
      data: [
        { user: { name: 'Alice', age: 30 } },
        { user: { name: 'Bob', age: 25 } },
        { user: { name: 'Chen', age: 41 } },
      ],
      series: [{ type: 'bar', xKey: 'user.name', yKey: 'user.age', yName: 'Age' }],
    }),
  );

  // The records here have field names that really contain a dot, so dot notation is turned off.
  stage.own(
    AgCharts.create({
      ...stage.options,
      container: right!,
      title: { text: 'suppressFieldDotNotation' },
      suppressFieldDotNotation: true,
      data: [
        { 'user.name': 'Alice', 'user.age': 30 },
        { 'user.name': 'Bob', 'user.age': 25 },
        { 'user.name': 'Chen', 'user.age': 41 },
      ],
      series: [{ type: 'bar', xKey: 'user.name', yKey: 'user.age', yName: 'Age' }],
    }),
  );
  return stage.dispose;
}
