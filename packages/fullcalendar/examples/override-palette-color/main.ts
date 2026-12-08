// Override One Palette Colour: redeclare a few palette variables, switched by className
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, weekday } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const mon = weekday(1);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'today' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      expandRows: true,
      nowIndicator: true,
      // style.css redeclares the palette variables under this class.
      className: 'night-sky',
      events: [
        { title: 'Observatory tour', start: at(mon, '10:00'), end: at(mon, '12:00') },
        { title: 'Lecture', start: at(mon + 2, '13:00'), end: at(mon + 2, '15:00') },
        { title: 'Telescope time', start: at(mon + 4, '09:00'), end: at(mon + 4, '11:30') },
      ],
    }),
  );
  calendar.render();

  const setOverride = (on: boolean): void => {
    calendar.setOption('className', on ? 'night-sky' : '');
    stage.say(on ? 'className: night-sky (overrides on)' : 'stock Monarch purple');
  };
  setOverride(true);
  stage.toggle('Overrides', { checked: true, onChange: setOverride });

  if (stage.preview) stage.every(1800, (i) => setOverride(i % 2 === 1));

  return stage.dispose;
}
