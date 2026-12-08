// Simple Weekly Recurrence: two weekly classes from two objects
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Browse forward and back: the classes keep coming.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      slotMinTime: '07:00',
      slotMaxTime: '21:00',
      expandRows: true,
      events: [
        // 0 = Sunday … 6 = Saturday; no start or end dates at all
        { title: 'Yoga', daysOfWeek: [2, 4], startTime: '18:00', endTime: '19:00', color: '#14b8a6' },
        { title: 'Spin class', daysOfWeek: [1, 3, 5], startTime: '07:30', endTime: '08:15', color: '#f97316' },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1800, (i) => (i % 4 === 3 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
