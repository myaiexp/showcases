// Slot Header Hooks: sun and moon hour labels
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hour labels are DOM nodes with a day or night mark.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      slotDuration: '00:30:00',
      slotMinTime: '06:00',
      slotMaxTime: '23:00',
      allDaySlot: false,
      slotHeaderClass: (info) => (info.isMajor ? 'hour-major' : ''),
      slotHeaderDividerClass: 'hour-line',
      slotHeaderContent: (info) => {
        const h = info.date.getHours();
        const el = document.createElement('span');
        el.textContent = `${h >= 18 || h < 6 ? '☾' : '☀'} ${info.text}`;
        return { domNodes: [el] };
      },
      events: [
        { title: 'Morning run', start: at(0, '06:30'), end: at(0, '07:15'), color: '#34d399' },
        { title: 'Planning', start: at(0, '09:00'), end: at(0, '11:00'), color: '#38bdf8' },
        { title: 'Dinner', start: at(0, '19:00'), end: at(0, '20:30'), color: '#f472b6' },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1500, (i) => calendar.scrollToTime(['06:00', '12:00', '17:00'][i % 3]!));

  return stage.dispose;
}
