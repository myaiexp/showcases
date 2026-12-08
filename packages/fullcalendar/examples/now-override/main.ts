// Overriding Now: a fake clock drives now
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'The clock is fake: now is set to a time that advances while you watch.',
  });
  // 08:00 today in fake minutes; every tick moves the clock forward 20 minutes.
  let minutes = 8 * 60;
  const fakeNow = () =>
    `${day(0)}T${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:00`;

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      allDaySlot: false,
      now: fakeNow(),
      nowIndicator: true,
      events: [
        { title: 'Standup', start: at(0, '09:00'), end: at(0, '09:30'), color: '#38bdf8' },
        { title: 'Lunch', start: at(0, '12:00'), end: at(0, '13:00'), color: '#34d399' },
        { title: 'Review', start: at(0, '15:00'), end: at(0, '16:00'), color: '#a78bfa' },
      ],
    }),
  );
  calendar.render();

  stage.every(700, () => {
    minutes = minutes >= 17 * 60 ? 8 * 60 : minutes + 20;
    calendar.setOption('now', fakeNow());
    stage.say(`now: ${fakeNow().slice(11, 16)}`);
  });

  return stage.dispose;
}
