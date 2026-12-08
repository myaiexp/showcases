// Limit Rows per Day: rows including the link, or as many as the cell is tall
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Compare the row cap with "fit the cell".' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      dayMaxEventRows: 3,
      events: [
        { title: 'Release', start: day(0), end: day(3), color: '#ef4444' },
        ...['A', 'B', 'C', 'D', 'E'].map((t, i) => ({
          title: `Task ${t}`,
          start: at(1, `${String(9 + i).padStart(2, '0')}:00`),
        })),
        ...['X', 'Y'].map((t, i) => ({ title: `Chore ${t}`, start: at(4, `${String(9 + i).padStart(2, '0')}:00`) })),
      ],
    }),
  );
  calendar.render();

  const rows = (n: number | boolean) => {
    calendar.setOption('dayMaxEventRows', n);
    stage.say(`dayMaxEventRows: ${n}`);
  };
  stage.slider('dayMaxEventRows', { min: 1, max: 6, step: 1, value: 3, onInput: rows });
  stage.toggle('fit cell height', { checked: false, onChange: (v) => rows(v ? true : 3) });
  if (stage.preview) {
    const steps = [3, 2, 1, true, 4, false];
    stage.every(1500, (i) => rows(steps[i % steps.length]!));
  }

  return stage.dispose;
}
