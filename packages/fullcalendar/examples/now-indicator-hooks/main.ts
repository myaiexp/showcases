// Now Indicator Hooks: chip, line and dot restyled
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'A time chip on the axis, a dashed amber line and a pink dot.' });
  let minutes = 10 * 60;
  const clock = () =>
    `${day(0)}T${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:00`;

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      allDaySlot: false,
      now: clock(),
      nowIndicator: true,
      nowIndicatorHeaderContent: (info) => {
        const chip = document.createElement('span');
        chip.className = 'now-chip';
        chip.textContent = calendar.formatDate(info.date, { hour: 'numeric', minute: '2-digit' });
        return { domNodes: [chip] };
      },
      nowIndicatorLineClass: 'now-line',
      nowIndicatorDotClass: 'now-dot',
      events: [
        { title: 'Workshop', start: at(0, '09:30'), end: at(0, '11:30'), color: '#38bdf8' },
        { title: 'Lunch', start: at(0, '12:00'), end: at(0, '13:00'), color: '#34d399' },
      ],
    }),
  );
  calendar.render();

  stage.every(900, () => {
    minutes = minutes >= 16 * 60 ? 9 * 60 : minutes + 15;
    calendar.setOption('now', clock());
  });

  return stage.dispose;
}
