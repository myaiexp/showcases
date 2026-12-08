// Custom Toolbar Buttons: own buttons with click handlers
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Press "+ Standup" to drop an event on today. Today is renamed "Back to now".',
  });
  // The click handler above refers to the calendar, which exists by the time it is clicked.

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      // A name in buttons becomes a token in headerToolbar.
      buttons: {
        addStandup: {
          text: '+ Standup',
          hint: 'Add a standup to today',
          isPrimary: true,
          click: () => {
            const n = calendar.getEvents().length;
            calendar.addEvent({ title: `Standup #${n}`, start: at(0, '09:30'), end: at(0, '09:45'), color: '#38bdf8' });
            stage.log(`click: added event #${n}`);
          },
        },
        // A standard button can be overridden by name.
        today: { text: 'Back to now', display: 'text' },
      },
      headerToolbar: { start: 'prev,next today', center: 'title', end: 'addStandup' },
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

  // A card has no pointer, so it presses the custom button's handler itself.
  if (stage.preview)
    stage.every(1500, () => calendar.addEvent({ title: 'Standup', start: at(0, '09:30'), color: '#38bdf8' }));

  return stage.dispose;
}
