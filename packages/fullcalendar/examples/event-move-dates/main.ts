// Shift a Whole Event with moveDates
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The meeting runs late, so it slides; its length stays one hour.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '17:00',
      expandRows: true,
      events: [{ id: 'sync', title: 'Vendor sync', start: at(0, '09:00'), end: at(0, '10:00') }],
    }),
  );
  calendar.render();

  const sync = calendar.getEventById('sync')!;
  const move = (delta: Parameters<typeof sync.moveDates>[0], label: string) => {
    sync.moveDates(delta);
    stage.say(`moveDates(${label}) → ${sync.startStr.slice(5, 16)}`);
  };
  stage.button('+1 hour', { onClick: () => move({ hours: 1 }, '{ hours: 1 }') });
  stage.button('+1 day', { onClick: () => move({ days: 1 }, '{ days: 1 }') });
  stage.button('-90 min', { onClick: () => move('-01:30', "'-01:30'") });
  if (stage.preview) {
    const script: [Parameters<typeof sync.moveDates>[0], string][] = [
      [{ hours: 1 }, '{ hours: 1 }'],
      [{ hours: 1 }, '{ hours: 1 }'],
      [{ days: 1 }, '{ days: 1 }'],
      ['-03:00', "'-03:00'"],
      [{ days: -1 }, '{ days: -1 }'],
    ];
    stage.every(1500, (i) => move(...script[i % script.length]!));
  }

  return stage.dispose;
}
