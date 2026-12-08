// Date Parsing Formats: ISO, epoch and Date inputs
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Toggle UTC: events given with a Z or as an instant move, the plain string stays on the clock.',
  });
  const noon = new Date(`${day(0)}T12:00:00`);

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      timeZone: 'local',
      slotMinTime: '06:00',
      slotMaxTime: '22:00',
      allDaySlot: false,
      events: [
        // No offset: read on the calendar's own clock, so it never moves.
        { title: 'ISO, no offset', start: at(0, '12:00'), end: at(0, '12:45'), color: '#34d399' },
        // A Z offset is an exact instant: its wall time depends on the time zone.
        { title: 'ISO with Z', start: `${day(0)}T12:00:00Z`, end: `${day(0)}T13:00:00Z`, color: '#38bdf8' },
        {
          title: 'Epoch milliseconds',
          start: noon.getTime() + 3 * 3600_000,
          end: noon.getTime() + 4 * 3600_000,
          color: '#fbbf24',
        },
        {
          title: 'Date object',
          start: new Date(noon.getTime() - 3 * 3600_000),
          end: new Date(noon.getTime() - 2 * 3600_000),
          color: '#f472b6',
        },
      ],
    }),
  );
  calendar.render();

  const apply = (on: boolean) => {
    calendar.setOption('timeZone', on ? 'UTC' : 'local');
    stage.say(`timeZone: '${on ? 'UTC' : 'local'}'`);
  };
  stage.toggle('timeZone: UTC', { checked: false, onChange: apply });
  if (stage.preview) stage.every(2000, (i) => apply(i % 2 === 0));

  return stage.dispose;
}
