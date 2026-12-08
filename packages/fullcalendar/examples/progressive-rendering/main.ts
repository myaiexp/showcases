// progressiveEventRendering
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Reload and watch: the fast source either shows early or waits for the slow one.',
  });
  let progressive = true;
  let sourceCalls = 0;

  const source = (name: string, ms: number, color: string, offset: number) => ({
    id: name,
    events: async () => {
      sourceCalls++;
      await stage.wait(ms);
      return [{ title: `${name} source`, start: day(offset), color }];
    },
  });

  const build = () =>
    stage.own(
      new Calendar(stage.root, {
        ...stage.options,
        plugins: [pulseTheme, dayGridPlugin],
        initialView: 'dayGridWeek',
        headerToolbar: { left: 'prev,next', center: 'title', right: '' },
        progressiveEventRendering: progressive,
        eventSources: [source('fast', 300, '#22c55e', 1), source('slow', 1800, '#f59e0b', 3)],
        eventsSet: (events) => stage.log(`eventsSet: ${events.length} events in memory (progressive ${progressive})`),
      }),
    );
  let calendar = build();
  calendar.render();

  const reload = () => {
    stage.drop(calendar);
    calendar = build();
    calendar.render();
    stage.say(`progressiveEventRendering: ${progressive}, ${sourceCalls} fetches so far`);
  };
  stage.toggle('progressiveEventRendering', {
    checked: true,
    onChange: (v) => {
      progressive = v;
      reload();
    },
  });
  stage.button('Reload', { onClick: reload });
  if (stage.preview)
    stage.every(3200, (i) => {
      progressive = i % 2 === 1;
      reload();
    });

  return stage.dispose;
}
