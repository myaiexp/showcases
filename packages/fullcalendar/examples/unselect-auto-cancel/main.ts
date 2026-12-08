// Keep Selection While Editing: a form that keeps the selection
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Select days, then click in the form: the selection stays. Click anywhere else and it clears.',
  });
  const side = stage.aside(220);
  const form = document.createElement('div');
  form.className = 'booking-form form';
  const title = document.createElement('strong');
  title.textContent = 'Book these days';
  const name = document.createElement('input');
  name.placeholder = 'Your name';
  const dates = document.createElement('small');
  dates.textContent = 'No days selected';
  form.append(title, name, dates);
  side.append(form);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin, interactionPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { start: 'prev,next', center: 'title', end: '' },
      selectable: true,
      unselectAuto: true,
      // Clicks inside this element do not clear the selection.
      unselectCancel: '.booking-form',
      select: (info) => {
        dates.textContent = `${info.startStr} to ${info.endStr}`;
      },
      unselect: () => {
        dates.textContent = 'No days selected';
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

  stage.toggle('unselectAuto', { checked: true, onChange: (on) => calendar.setOption('unselectAuto', on) });
  if (stage.preview) stage.every(1700, (i) => (i % 2 ? calendar.unselect() : calendar.select(day(2), day(5))));

  return stage.dispose;
}
