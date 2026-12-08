// eventDisplay Presets: the same events drawn five ways
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

const MODES = ['auto', 'block', 'list-item', 'background', 'none'] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Pick a preset for the whole calendar.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      eventDisplay: 'auto',
      events: [
        { title: 'Standup', start: at(0, '09:30'), end: at(0, '10:00') },
        { title: 'Design review', start: at(1, '14:00'), end: at(1, '15:00') },
        { title: 'Launch day', start: day(2), end: day(5), color: '#f97316' },
        { title: 'Dentist', start: at(4, '08:15') },
        { title: 'Workshop', start: at(7, '10:00'), end: at(7, '16:00') },
      ],
    }),
  );
  calendar.render();

  const apply = (mode: (typeof MODES)[number]) => {
    calendar.setOption('eventDisplay', mode);
    stage.say(`eventDisplay: '${mode}'`);
  };
  stage.select('eventDisplay', { options: MODES.map((m) => ({ value: m, label: m })), onChange: apply });
  if (stage.preview) stage.every(1700, (i) => apply(MODES[(i + 1) % MODES.length]!));

  return stage.dispose;
}
