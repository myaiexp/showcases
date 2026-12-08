// List-Item Event Hooks: square dots and bold titles for dot-style events only
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Timed events are dots; the all-day banner is a block and is left alone.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [
        { title: 'Standup', start: at(0, '09:30'), color: '#ef4444' },
        { title: 'Lunch', start: at(0, '12:00'), color: '#f59e0b' },
        { title: 'Review', start: at(1, '15:00'), color: '#3b82f6' },
        { title: 'Team offsite', start: day(2), end: day(5), color: '#8b5cf6' },
        { title: 'Dentist', start: at(4, '08:30'), color: '#10b981' },
      ],
      listItemEventClass: 'li-event',
      // the dot: the element before the inner wrapper
      listItemEventBeforeClass: 'li-dot',
      listItemEventTitleClass: 'li-title',
    }),
  );
  calendar.render();
  stage.say('listItemEvent*Class: dot events only');

  return stage.dispose;
}
