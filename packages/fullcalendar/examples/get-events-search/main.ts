// Search Events with getEvents
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

const TITLES = [
  'Design review',
  'Budget review',
  'Team lunch',
  'Design sprint',
  'Customer call',
  'Release',
  'Retro',
  'Budget planning',
  'Design crit',
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Type "design" or "budget".' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [pulseTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
      eventColor: '#475569',
      events: TITLES.map((title, i) => ({ title, start: day(((i * 3) % 18) - 3) })),
    }),
  );
  calendar.render();

  const search = (query: string) => {
    const q = query.trim().toLowerCase();
    let hits = 0;
    // getEvents returns the live Event Objects, so setProp changes what is on screen
    for (const e of calendar.getEvents()) {
      const hit = q !== '' && e.title.toLowerCase().includes(q);
      if (hit) hits++;
      e.setProp('color', hit ? '#f59e0b' : '#475569');
      e.setProp('contrastColor', hit ? '#111827' : '#ffffff');
    }
    stage.say(q ? `"${q}": ${hits} of ${calendar.getEvents().length} events` : `${calendar.getEvents().length} events`);
  };
  stage.text('Search', { value: '', onChange: search });
  search('');
  if (stage.preview) {
    const queries = ['design', 'budget', 'review', ''];
    stage.every(1600, (i) => search(queries[i % queries.length]!));
  }

  return stage.dispose;
}
