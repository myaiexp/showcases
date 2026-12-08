// Toolbar Elements: a legend and counter in the toolbar
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';
import './style.css';

const CALENDARS = { Work: '#38bdf8', Home: '#34d399', Travel: '#fbbf24', Focus: '#a78bfa' };

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The legend chips and the counter are toolbar elements, not buttons.' });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      toolbarElements: {
        // Each value is injectable content; domNodes keeps the markup out of strings.
        legend: () => {
          const wrap = document.createElement('span');
          wrap.className = 'legend';
          for (const [name, colour] of Object.entries(CALENDARS)) {
            const chip = document.createElement('span');
            chip.className = 'chip';
            chip.style.setProperty('--dot', colour);
            chip.textContent = name;
            wrap.append(chip);
          }
          return { domNodes: [wrap] };
        },
        counter: () => ({
          domNodes: [
            Object.assign(document.createElement('span'), {
              className: 'count',
              textContent: `${calendar.getEvents().length} events`,
            }),
          ],
        }),
      },
      headerToolbar: { start: 'prev,next today', center: 'title', end: 'legend counter' },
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

  if (stage.preview)
    stage.every(1600, (i) =>
      calendar.addEvent({ title: 'New', start: day(-4 + (i % 9)), color: Object.values(CALENDARS)[i % 4] }),
    );

  return stage.dispose;
}
