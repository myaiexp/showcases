// RRule: iCalendar Text Rule: the same series written as an RRULE string
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import rrulePlugin from '@fullcalendar/rrule';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

// 'YYYYMMDDTHHMMSS' with no Z: the calendar's own time zone
const stamp = (offset: number, time: string): string => at(offset, time).replace(/[-:]/g, '');

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Tuesdays and Thursdays at 09:00, written as DTSTART and RRULE lines.' });
  const rule = `DTSTART:${stamp(-21, '09:00')}\nRRULE:FREQ=WEEKLY;BYDAY=TU,TH`;

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [rrulePlugin, classicTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      slotMinTime: '07:00',
      slotMaxTime: '14:00',
      expandRows: true,
      events: [{ title: 'Language class', rrule: rule, duration: '01:00', color: '#16a34a' }],
    }),
  );
  calendar.render();
  stage.say('RRULE:FREQ=WEEKLY;BYDAY=TU,TH');
  stage.log(rule.replace('\n', '  |  '));

  if (stage.preview) stage.every(1800, () => calendar.next());

  return stage.dispose;
}
