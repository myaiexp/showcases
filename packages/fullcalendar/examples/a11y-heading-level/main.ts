// Heading Level of the Title
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The title looks the same; its place in the document outline changes.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      headingLevel: 2,
      events: [
        { title: 'Launch', start: day(3) },
        { title: 'Audit', start: day(8) },
      ],
    }),
  );
  calendar.render();

  const apply = (level: number) => {
    calendar.setOption('headingLevel', level);
    stage.after(60, () => {
      const title = stage.root.querySelector('[aria-level]');
      stage.say(`headingLevel: ${level} → aria-level="${title?.getAttribute('aria-level')}"`);
    });
  };
  stage.slider('headingLevel', { min: 1, max: 6, step: 1, value: 2, format: (v) => `h${v}`, onInput: apply });
  if (stage.preview) stage.every(1500, (i) => apply(1 + (i % 6)));

  return stage.dispose;
}
