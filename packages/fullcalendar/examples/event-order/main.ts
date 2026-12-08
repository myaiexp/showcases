// Event Order
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

const TASKS: [string, number, string][] = [
  ['Write report', 2, '#3b82f6'],
  ['Fix prod bug', 1, '#ef4444'],
  ['Book travel', 3, '#22c55e'],
  ['Review PR', 2, '#f59e0b'],
  ['Backup check', 3, '#8b5cf6'],
];

type Order =
  | string
  | ((
      a: { title: string; extendedProps: Record<string, unknown> },
      b: { title: string; extendedProps: Record<string, unknown> },
    ) => number);
const ORDERS: { label: string; value: Order }[] = [
  { label: 'title', value: 'title' },
  { label: '-title (descending)', value: '-title' },
  // 'priority' is a non-standard field, found in extendedProps
  { label: 'priority, title', value: 'priority,title' },
  { label: 'function: shortest title first', value: (a, b) => a.title.length - b.title.length },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'All five tasks are on today. Change how the day sorts them.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridDay',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      eventOrder: 'title',
      events: TASKS.map(([title, priority, color]) => ({
        title: `${title} (P${priority})`,
        start: day(0),
        priority,
        color,
      })),
    }),
  );
  calendar.render();

  const apply = (i: number) => {
    calendar.setOption('eventOrder', ORDERS[i]!.value as never);
    stage.say(`eventOrder: ${ORDERS[i]!.label}`);
  };
  stage.select('eventOrder', { options: ORDERS.map((o, i) => ({ value: i, label: o.label })), onChange: apply });
  apply(0);
  if (stage.preview) stage.every(1700, (i) => apply((i + 1) % ORDERS.length));

  return stage.dispose;
}
