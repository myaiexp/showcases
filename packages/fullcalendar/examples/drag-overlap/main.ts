// Allow or Forbid Overlap
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

type Rule = 'allow' | 'forbid' | 'soft only';
const RULES: Rule[] = ['allow', 'forbid', 'soft only'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Drag "Walk-in" over the other events under each rule. The interview can never be overlapped.',
  });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, timeGridPlugin, interactionPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '15:00',
      expandRows: true,
      editable: true,
      eventOverlap: true,
      events: [
        { id: 'walkin', title: 'Walk-in', start: at(0, '08:30'), end: at(0, '09:30'), color: '#f97316' },
        {
          title: 'Focus time (soft)',
          start: at(0, '10:00'),
          end: at(0, '11:30'),
          color: '#64748b',
          extendedProps: { soft: true },
        },
        // overlap: false on one event: nothing may be dropped over it
        { title: 'Interview', start: at(0, '12:30'), end: at(0, '13:30'), color: '#e11d48', overlap: false },
      ],
    }),
  );
  calendar.render();

  const apply = (rule: Rule) => {
    // a function gets the still event and the moving one and answers true or false
    const value =
      rule === 'allow'
        ? true
        : rule === 'forbid'
          ? false
          : (still: { extendedProps: Record<string, unknown> }) => Boolean(still.extendedProps.soft);
    calendar.setOption('eventOverlap', value as never);
    stage.say(`eventOverlap: ${rule === 'soft only' ? 'function(still, moving)' : value}`);
  };
  stage.select('eventOverlap', { options: RULES.map((r) => ({ value: r, label: r })), onChange: apply });
  if (stage.preview) {
    const w = calendar.getEventById('walkin')!;
    const stops: [string, string][] = [
      ['08:30', '09:30'],
      ['09:30', '10:30'],
      ['11:30', '12:30'],
      ['08:30', '09:30'],
    ];
    stage.every(1500, (i) => {
      apply(RULES[i % RULES.length]!);
      const [from, to] = stops[i % stops.length]!;
      w.setDates(at(0, from), at(0, to));
    });
  }

  return stage.dispose;
}
