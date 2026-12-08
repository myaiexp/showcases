// Day Count and Hidden Days: duration versus dayCount
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Compare the two views as weekends are hidden: one keeps four days, the other loses some.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'durationFour',
      views: {
        durationFour: { type: 'dayGrid', duration: { days: 4 } },
        countFour: { type: 'dayGrid', dayCount: 4 },
      },
      buttons: { durationFour: { text: 'duration: 4 days' }, countFour: { text: 'dayCount: 4' } },
      headerToolbar: { start: 'prev,next today', center: 'title', end: 'durationFour,countFour' },
      weekends: true,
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

  const apply = (on: boolean) => {
    calendar.setOption('weekends', on);
    stage.say(`weekends: ${on}`);
  };
  stage.toggle('weekends', { checked: true, onChange: apply });
  if (stage.preview)
    stage.every(1500, (i) =>
      i % 3 === 2
        ? calendar.changeView(calendar.view.type === 'countFour' ? 'durationFour' : 'countFour')
        : apply(i % 3 === 1),
    );

  return stage.dispose;
}
