// Find an Event by ID: look an event up, jump to its date and mark it
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day, monthDay } from '../../shared/dates.ts';

const TICKETS = [
  { id: 'T-101', title: 'Fix login', start: monthDay(4) },
  { id: 'T-102', title: 'Dark mode', start: monthDay(12) },
  { id: 'T-103', title: 'CSV export', start: monthDay(19) },
  { id: 'T-104', title: 'Rate limits', start: monthDay(26) },
  { id: 'T-105', title: 'Next month polish', start: monthDay(9, 1) },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick a ticket id.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: TICKETS.map((t) => ({ ...t, color: '#64748b' })),
    }),
  );
  calendar.render();

  let current: string | null = null;
  const find = (id: string) => {
    if (current) calendar.getEventById(current)?.setProp('color', '#64748b');
    // getEventById returns null for an unknown id
    const event = calendar.getEventById(id);
    if (!event) return stage.say(`no event with id ${id}`);
    current = id;
    event.setProp('color', '#f43f5e');
    calendar.gotoDate(event.start!);
    stage.say(`getEventById('${id}') → ${event.title}`);
  };
  stage.select('Event id', {
    options: TICKETS.map((t) => ({ value: t.id, label: `${t.id} ${t.title}` })),
    onChange: find,
  });
  find('T-101');
  if (stage.preview) stage.every(1800, (i) => find(TICKETS[(i + 1) % TICKETS.length]!.id));
  void day;

  return stage.dispose;
}
