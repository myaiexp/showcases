// Your First Calendar: a month view with a theme, a toolbar and a few events
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import listPlugin from 'fullcalendar/list';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Switch views with the buttons on the right.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin, timeGridPlugin, listPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,listWeek',
      },
      events: [
        { title: 'Team meeting', start: at(0, '10:00'), end: at(0, '11:00') },
        { title: 'Lunch with Aino', start: at(1, '12:00') },
        { title: 'Conference', start: day(3), end: day(6) },
        { title: 'Dentist', start: at(-2, '15:30') },
        { title: 'Release day', start: day(9) },
      ],
    }),
  );
  calendar.render();

  return stage.dispose;
}
