// Toggle All-Day with setAllDay
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Flip the event between all-day and timed.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      expandRows: true,
      events: [{ id: 'conf', title: 'Conference', start: at(1, '10:00'), end: at(1, '13:00'), color: '#8b5cf6' }],
    }),
  );
  calendar.render();

  const conf = calendar.getEventById('conf')!;
  let keep = false;
  const flip = () => {
    conf.setAllDay(!conf.allDay, { maintainDuration: keep });
    stage.say(
      `setAllDay(${conf.allDay}, { maintainDuration: ${keep} }) → ${conf.startStr} to ${conf.endStr || 'no end'}`,
    );
  };
  stage.button('Flip allDay', { onClick: flip });
  stage.toggle('maintainDuration', { checked: false, onChange: (v) => (keep = v) });
  if (stage.preview) stage.every(1800, flip);

  return stage.dispose;
}
