// A Theme of Your Own: the skeleton plus class-name props pointed at your own CSS
import { Calendar } from 'fullcalendar';
import dayGridPlugin from 'fullcalendar/daygrid';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      // No theme plugin: every look below comes from this example's style.css.
      plugins: [dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'today' },
      className: 'paper',
      toolbarTitleClass: 'paper-title',
      buttonClass: (info) => (info.isSelected ? 'paper-button paper-button-on' : 'paper-button'),
      dayHeaderClass: 'paper-head',
      dayRowClass: 'paper-row',
      // Function form: the cell's state picks extra classes.
      dayCellClass: (info) =>
        ['paper-cell', info.isToday && 'paper-today', info.isOther && 'paper-other', info.isPast && 'paper-past']
          .filter(Boolean)
          .join(' '),
      blockEventClass: 'paper-event',
      listItemEventBeforeClass: 'paper-dot',
      eventColor: '#c2410c',
      events: [
        { title: 'Pottery class', start: at(-4, '18:00') },
        { title: 'Garden day', start: day(1), end: day(3), color: '#15803d' },
        { title: 'Deadline', start: day(5), color: '#b91c1c' },
        { title: 'Tea with Mum', start: at(0, '15:00') },
        { title: 'Reading week', start: day(9), end: day(14), color: '#1d4ed8' },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(2400, (i) => (i % 3 === 2 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
