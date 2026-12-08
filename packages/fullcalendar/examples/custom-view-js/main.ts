// Custom View From Scratch: a view drawn by a content function
import { Calendar, sliceEvents } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'busyness',
      headerToolbar: { start: 'prev,next today', center: 'title', end: '' },
      views: {
        busyness: {
          className: 'busyness-view',
          // Props carry the view's date range and the event store.
          content: (props) => {
            const segs = sliceEvents(props, true);
            const root = document.createElement('div');
            root.className = 'busy';
            const days = 7;
            for (let i = 0; i < days; i++) {
              const d = new Date(props.dateProfile.currentRange.start.valueOf());
              d.setDate(d.getDate() + i);
              const n = segs.filter((s) => s.range.start.toDateString() === d.toDateString()).length;
              const row = document.createElement('div');
              row.className = 'busy-row';
              const label = document.createElement('span');
              label.textContent = d.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' });
              const bar = document.createElement('div');
              bar.className = 'busy-bar';
              bar.style.width = `${n * 22}%`;
              const num = document.createElement('span');
              num.textContent = String(n);
              row.append(label, bar, num);
              root.append(row);
            }
            return { domNodes: [root] };
          },
          didMount: () => stage.log('view didMount'),
          willUnmount: () => stage.log('view willUnmount'),
        },
      },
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

  if (stage.preview) stage.every(1800, (i) => (i % 3 === 2 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
