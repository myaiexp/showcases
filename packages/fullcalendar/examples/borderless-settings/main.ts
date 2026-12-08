// Borderless Edges: drop the calendar's outer border, or one edge of it
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

const EDGES = ['borderless', 'borderlessTop', 'borderlessBottom', 'borderlessX'] as const;
type Edge = (typeof EDGES)[number];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'today' },
      events: [
        { title: 'Pottery', start: day(-2) },
        { title: 'Road trip', start: day(2), end: day(5) },
        { title: 'Recital', start: day(8) },
      ],
    }),
  );
  calendar.render();

  const set = (edge: Edge | 'none'): void => {
    for (const e of EDGES) calendar.setOption(e, e === edge);
    stage.say(edge === 'none' ? 'all borders' : `${edge}: true`);
  };
  set('none');
  stage.select('Setting', {
    options: [{ label: 'none', value: 'none' as const }, ...EDGES.map((e) => ({ label: e, value: e }))],
    value: 'none',
    onChange: set,
  });

  if (stage.preview) stage.every(1700, (i) => set(i % 5 === 4 ? 'none' : EDGES[i % 5]!));

  return stage.dispose;
}
