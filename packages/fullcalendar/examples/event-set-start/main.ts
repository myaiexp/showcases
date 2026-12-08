// Move a Start with setStart
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Both events start 30 minutes later per click. Only the second keeps its end moving along.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      events: [
        { id: 'plain', title: 'setStart(date)', start: at(0, '09:00'), end: at(0, '11:00'), color: '#6366f1' },
        { id: 'keep', title: 'maintainDuration', start: at(2, '09:00'), end: at(2, '11:00'), color: '#10b981' },
      ],
    }),
  );
  calendar.render();

  const shift = (id: string, day: number, keep: boolean, mins: number) => {
    const ev = calendar.getEventById(id)!;
    const hh = 9 + Math.floor(mins / 60);
    const mm = mins % 60;
    ev.setStart(at(day, `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`), { maintainDuration: keep });
  };
  let mins = 0;
  const step = () => {
    mins = mins >= 90 ? 0 : mins + 30;
    if (mins === 0) {
      calendar.getEventById('plain')!.setDates(at(0, '09:00'), at(0, '11:00'));
      calendar.getEventById('keep')!.setDates(at(2, '09:00'), at(2, '11:00'));
    } else {
      shift('plain', 0, false, mins);
      shift('keep', 2, true, mins);
    }
    stage.say(`start +${mins} min: the left event shrinks, the right one slides`);
  };
  stage.button('Start +30 min', { onClick: step });
  if (stage.preview) stage.every(1500, step);

  return stage.dispose;
}
