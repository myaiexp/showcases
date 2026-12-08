// External Toolbar: prev, next and view buttons outside
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, weekday } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'The buttons are not FullCalendar buttons: they call the calendar from outside.',
  });
  const mon = weekday(1);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: false,
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      events: [
        { title: 'Stand-up', start: at(mon, '09:30'), end: at(mon, '09:45'), color: '#38bdf8' },
        { title: 'Planning', start: at(mon, '10:00'), end: at(mon, '12:00'), color: '#a78bfa' },
        { title: 'Lunch & learn', start: at(mon + 1, '12:00'), end: at(mon + 1, '13:00'), color: '#34d399' },
        { title: 'Design crit', start: at(mon + 1, '14:00'), end: at(mon + 1, '15:30'), color: '#f472b6' },
        { title: 'Client call', start: at(mon + 2, '09:00'), end: at(mon + 2, '10:00'), color: '#fbbf24' },
        { title: 'Pairing', start: at(mon + 2, '13:00'), end: at(mon + 2, '16:00'), color: '#38bdf8' },
        { title: '1:1', start: at(mon + 3, '11:00'), end: at(mon + 3, '11:30'), color: '#fb7185' },
        { title: 'Review', start: at(mon + 3, '15:00'), end: at(mon + 3, '16:00'), color: '#a78bfa' },
        { title: 'Demo day', start: at(mon + 4, '14:00'), end: at(mon + 4, '16:30'), color: '#34d399' },
        { title: 'Team offsite', start: day(mon + 4), allDay: true, color: '#fbbf24' },
      ],
      // The title text is the view's own; datesSet fires after every navigation.
      datesSet: (info) => stage.say(info.view.title),
    }),
  );
  calendar.render();

  stage.button('Prev', { onClick: () => calendar.prev() });
  stage.button('Today', { onClick: () => calendar.today() });
  stage.button('Next', { onClick: () => calendar.next() });
  stage.button('Week', { onClick: () => calendar.changeView('timeGridWeek') });
  stage.button('Month', { onClick: () => calendar.changeView('dayGridMonth') });
  if (stage.preview)
    stage.every(1800, (i) =>
      i % 4 === 3
        ? calendar.changeView(calendar.view.type === 'timeGridWeek' ? 'dayGridMonth' : 'timeGridWeek')
        : calendar.next(),
    );

  return stage.dispose;
}
