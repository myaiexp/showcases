// A Failing Event Source: failureCallback, the failure handlers and a retry
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The source fails on every odd request. Retry until it loads.' });
  let calls = 0;

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [classicTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      eventSources: [
        {
          events: (_info, success, failure) => {
            calls++;
            if (calls % 2 === 1) failure({ name: 'Timeout', message: `request ${calls} timed out` });
            else
              success([
                { title: 'Flaky event', start: day(1) },
                { title: 'Another', start: day(3) },
              ]);
          },
          // the source's own handler runs first for this source
          failure: (err) => stage.log(`source failure: ${err.message}`),
        },
      ],
      // and the calendar-wide one runs for any source
      eventSourceFailure: (err) => stage.say(`eventSourceFailure: ${err.message}`),
      eventSourceSuccess: () => stage.say(`request ${calls} succeeded`),
    }),
  );
  calendar.render();

  stage.button('Retry (refetchEvents)', { onClick: () => calendar.refetchEvents() });
  if (stage.preview) stage.every(1600, () => calendar.refetchEvents());

  return stage.dispose;
}
