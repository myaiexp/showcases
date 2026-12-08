// Calendar, Source and Event Colours
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

const SCHEMES = [
  { label: 'Teal', color: '#0d9488', contrast: '#ffffff' },
  { label: 'Amber', color: '#f59e0b', contrast: '#1c1917' },
  { label: 'Rose', color: '#e11d48', contrast: '#ffffff' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Switch the calendar-wide colour. Only the "default" events change.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      eventColor: SCHEMES[0]!.color,
      eventContrastColor: SCHEMES[0]!.contrast,
      eventSources: [
        {
          // source level: every event in this array
          color: '#6366f1',
          contrastColor: '#ffffff',
          events: [
            { title: 'Source colour', start: day(1) },
            { title: 'Source colour 2', start: day(3) },
          ],
        },
        {
          events: [
            { title: 'Calendar default', start: day(0) },
            { title: 'Calendar default 2', start: day(2) },
            // event level wins over both
            { title: 'Own colour', start: day(4), color: '#111827', contrastColor: '#f9fafb' },
          ],
        },
      ],
    }),
  );
  calendar.render();

  const apply = (i: number) => {
    const s = SCHEMES[i]!;
    calendar.setOption('eventColor', s.color);
    calendar.setOption('eventContrastColor', s.contrast);
    stage.say(`eventColor: ${s.label} (${s.color})`);
  };
  stage.select('eventColor', { options: SCHEMES.map((s, i) => ({ value: i, label: s.label })), onChange: apply });
  if (stage.preview) stage.every(1700, (i) => apply((i + 1) % SCHEMES.length));

  return stage.dispose;
}
