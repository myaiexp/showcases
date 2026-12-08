// Default allDay Guess
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

type Mode = boolean | undefined;
const MODES: { value: Mode; label: string }[] = [
  { value: undefined, label: 'unset (guess)' },
  { value: true, label: 'true' },
  { value: false, label: 'false' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'No event sets allDay. Change defaultAllDay and watch the all-day row.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, timeGridPlugin],
      initialView: 'timeGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '18:00',
      expandRows: true,
      defaultAllDay: undefined,
      events: [
        { title: 'Date only', start: day(1) },
        { title: 'With time', start: at(0, '10:00'), end: at(0, '12:00') },
        { title: 'With time too', start: at(2, '13:00'), end: at(2, '15:00') },
        { title: 'Date range', start: day(3), end: day(5) },
      ],
    }),
  );
  calendar.render();

  const set = (mode: Mode) => {
    calendar.setOption('defaultAllDay', mode);
    stage.say(`defaultAllDay: ${mode === undefined ? 'unset, so FullCalendar guesses' : mode}`);
  };
  stage.select('defaultAllDay', { options: MODES, value: undefined, onChange: set });
  if (stage.preview) stage.every(2200, (i) => set(MODES[(i + 1) % MODES.length]!.value));

  return stage.dispose;
}
