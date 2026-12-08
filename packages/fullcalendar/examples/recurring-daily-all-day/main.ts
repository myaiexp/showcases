// Daily and Multi-Day Recurrence
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'One object repeats daily; another repeats on Mondays and lasts three days.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      events: [
        // no daysOfWeek and no startTime: every day, all-day
        { title: 'Code freeze', startRecur: day(-3), endRecur: day(3), color: '#ef4444', display: 'background' },
        // duration stretches each Monday's occurrence over three days
        { title: 'Sprint block', daysOfWeek: [1], duration: { days: 3 }, color: '#6366f1' },
      ],
    }),
  );
  calendar.render();

  if (stage.preview) stage.every(1700, (i) => (i % 4 === 3 ? calendar.today() : calendar.next()));

  return stage.dispose;
}
