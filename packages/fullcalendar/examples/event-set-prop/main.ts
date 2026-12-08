// Change an Event with setProp: one release card moves through its stages
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

const STAGES = [
  { title: 'v2.0 (draft)', color: '#94a3b8' },
  { title: 'v2.0 (in review)', color: '#f59e0b' },
  { title: 'v2.0 (shipped)', color: '#22c55e' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Step the release forward; each step is a few setProp calls.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      events: [
        { id: 'release', title: STAGES[0]!.title, start: day(1), end: day(4), allDay: true, color: STAGES[0]!.color },
        { title: 'Freeze', start: day(0) },
      ],
    }),
  );
  calendar.render();

  const release = calendar.getEventById('release')!;
  let step = 0;
  const advance = () => {
    step = (step + 1) % STAGES.length;
    const s = STAGES[step]!;
    release.setProp('title', s.title);
    release.setProp('color', s.color);
    // display 'list-item' turns the finished bar into a dot with text
    release.setProp('display', step === STAGES.length - 1 ? 'list-item' : 'block');
    stage.say(`setProp → ${s.title}`);
  };
  stage.button('Next stage', { onClick: advance });
  if (stage.preview) stage.every(1800, advance);

  return stage.dispose;
}
