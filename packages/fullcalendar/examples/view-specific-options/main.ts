// View-Specific Options: settings keyed by view name, view type and duration unit
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Switch views: each picks up the settings keyed to it.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin, timeGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'dayGridMonth,dayGridWeek,timeGridWeek,timeGridDay' },
      // Top level: applies wherever a view-specific entry does not override it.
      titleFormat: { year: 'numeric', month: 'long' },
      views: {
        // A view name: only the month grid.
        dayGridMonth: { titleFormat: { year: 'numeric', month: '2-digit' } },
        // A view type: timeGridWeek and timeGridDay.
        timeGrid: { slotMinTime: '08:00', slotMaxTime: '19:00', titleFormat: { month: 'short', day: 'numeric' } },
        // A duration unit: every view exactly one week long, dayGrid or timeGrid.
        week: { weekends: false },
      },
      events: [
        { title: 'Kick-off', start: at(0, '09:00'), end: at(0, '10:00') },
        { title: 'Workshop', start: at(1, '13:00'), end: at(1, '16:00') },
        { title: 'Trip', start: day(2), end: day(5) },
      ],
      datesSet: (info) => stage.say(`${info.view.type}: “${info.view.title}”`),
    }),
  );
  calendar.render();

  if (stage.preview) {
    const views = ['dayGridWeek', 'timeGridWeek', 'timeGridDay', 'dayGridMonth'];
    stage.every(2000, (i) => calendar.changeView(views[i % views.length]!));
  }

  return stage.dispose;
}
