// Date Objects and Time Zones: Dates in handlers are native Dates
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Click a slot, then flip the time zone: dateClick gives the same Date, read two ways.',
  });

  const calendar: Calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridDay',
      headerToolbar: false,
      timeZone: 'local',
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      allDaySlot: false,
      dateClick: (info) => {
        const utc = calendar.getOption('timeZone') === 'UTC';
        // The calendar's own clock decides which accessors give the slot's wall time.
        stage.log(
          utc
            ? `UTC reading: ${info.date.toUTCString()} (hour ${info.date.getUTCHours()})`
            : `local reading: ${info.date.toString().slice(0, 33)} (hour ${info.date.getHours()})`,
        );
      },
      events: [{ title: 'Click a free slot', start: at(0, '10:00'), end: at(0, '11:00'), color: '#38bdf8' }],
    }),
  );
  calendar.render();

  stage.toggle('timeZone: UTC', {
    checked: false,
    onChange: (on) => calendar.setOption('timeZone', on ? 'UTC' : 'local'),
  });
  if (stage.preview)
    stage.every(1800, (i) => {
      const now = new Date();
      stage.say(i % 2 ? `UTC: ${now.toUTCString()}` : `local: ${now.toString().slice(0, 33)}`);
    });

  return stage.dispose;
}
