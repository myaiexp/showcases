// Background Event Shading
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The bands behind the meetings are background events.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '09:00',
      slotMaxTime: '16:00',
      expandRows: true,
      // the default tint of every background event; an event's own color wins
      backgroundEventColor: '#f59e0b',
      events: [
        // a recurring background event: lunch every weekday
        { display: 'background', daysOfWeek: [1, 2, 3, 4, 5], startTime: '12:00', endTime: '13:00' },
        { display: 'background', start: at(2, '15:00'), end: at(2, '17:00'), color: '#ef4444' },
        { title: 'Planning', start: at(0, '09:30'), end: at(0, '11:00'), color: '#6366f1' },
        { title: 'Client call', start: at(1, '13:30'), end: at(1, '14:30'), color: '#10b981' },
        { title: 'Review', start: at(2, '10:00'), end: at(2, '12:30'), color: '#ec4899' },
      ],
    }),
  );
  calendar.render();
  stage.say('display: "background"');

  return stage.dispose;
}
