// JSON Feed in an Envelope: a blob URL source whose payload is { items: [...] }
import { Calendar } from 'fullcalendar';
import breezyTheme from 'fullcalendar/themes/breezy';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/breezy/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The events arrive from a JSON feed, unwrapped from an envelope.' });

  const body = JSON.stringify({
    generatedBy: 'showcase',
    items: [
      { id: 'j1', title: 'Feed event A', start: day(0) },
      { id: 'j2', title: 'Feed event B', start: day(2), end: day(4) },
      { id: 'j3', title: 'Feed event C', start: day(5) },
    ],
  });
  // A "#feed" fragment: FullCalendar appends ?start=…&end=… to the URL, which lands in the
  // fragment and is ignored, because a blob: URL cannot carry a query string.
  const url = `${URL.createObjectURL(new Blob([body], { type: 'application/json' }))}#feed`;
  stage.onDispose(() => URL.revokeObjectURL(url.split('#')[0]!));

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [breezyTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      // a different name for the range parameters sent to the feed
      startParam: 'from',
      endParam: 'to',
      events: { url, color: '#0891b2' },
      // the response is { items }, not an array, so hand FullCalendar the array
      eventSourceSuccess: (content) => (content as unknown as { items: never[] }).items,
      loading: (isLoading) => stage.log(isLoading ? 'loading: fetch started' : 'loading: fetch finished'),
    }),
  );
  calendar.render();
  stage.say('events: { url } + eventSourceSuccess');

  return stage.dispose;
}
