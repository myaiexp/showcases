// Change View With a Date: jump views to a date or range
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day, monthDay } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Each button calls changeView in a different way.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin, timeGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { start: 'prev,next today', center: 'title', end: 'dayGridMonth,timeGridWeek,timeGridDay' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      events: [
        { title: 'Design review', start: at(-8, '10:00'), end: at(-8, '11:00'), color: '#a78bfa' },
        { title: 'Launch week', start: day(-6), end: day(-2), color: '#38bdf8' },
        { title: 'Dentist', start: at(-3, '15:30'), color: '#fb7185' },
        { title: 'Team lunch', start: at(-1, '12:00'), end: at(-1, '13:00'), color: '#34d399' },
        { title: 'Stand-up', start: at(0, '09:30'), end: at(0, '09:45'), color: '#38bdf8' },
        { title: 'Client call', start: at(0, '14:00'), end: at(0, '15:00'), color: '#fbbf24' },
        { title: 'Workshop', start: at(0, '16:00'), end: at(0, '17:30'), color: '#a78bfa' },
        { title: 'Release', start: day(2), color: '#f472b6' },
        { title: 'Offsite', start: day(4), end: day(7), color: '#34d399' },
        { title: 'Budget sync', start: at(5, '11:00'), end: at(5, '12:00'), color: '#fbbf24' },
        { title: 'Retro', start: at(9, '15:00'), end: at(9, '16:00'), color: '#a78bfa' },
        { title: 'Hackday', start: day(12), color: '#38bdf8' },
        { title: 'Training', start: day(15), end: day(17), color: '#fb7185' },
      ],
    }),
  );
  calendar.render();

  const calls: [string, () => void][] = [
    ['changeView("timeGridDay")', () => calendar.changeView('timeGridDay')],
    ['changeView("timeGridDay", +4 days)', () => calendar.changeView('timeGridDay', day(4))],
    ['changeView("timeGrid", range)', () => calendar.changeView('timeGrid', { start: day(1), end: day(4) })],
    ['changeView("dayGridMonth", +1 month)', () => calendar.changeView('dayGridMonth', monthDay(15, 1))],
  ];
  for (const [label, run] of calls)
    stage.button(label, {
      onClick: () => {
        run();
        stage.say(label);
      },
    });
  if (stage.preview)
    stage.every(1800, (i) => {
      const [label, run] = calls[i % calls.length]!;
      run();
      stage.say(label);
    });

  return stage.dispose;
}
