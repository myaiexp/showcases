// Release Month: team event sources, a "+N more" popover and priority ordering
import { Calendar, type EventSourceInput } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { monthDay, seeded } from '../../shared/dates.ts';

const TEAMS = [
  {
    id: 'web',
    name: 'Web',
    color: '#2563eb',
    items: ['Ship nav', 'A/B test', 'Perf budget', 'Dark mode', 'Cookie banner'],
  },
  {
    id: 'mobile',
    name: 'Mobile',
    color: '#16a34a',
    items: ['iOS beta', 'Android RC', 'Store review', 'Crash fix', 'Push opt-in'],
  },
  {
    id: 'api',
    name: 'API',
    color: '#d97706',
    items: ['v2 freeze', 'Rate limits', 'Deprecate v1', 'SDK bump', 'Docs pass'],
  },
  {
    id: 'ops',
    name: 'Ops',
    color: '#dc2626',
    items: ['DB upgrade', 'Failover drill', 'Cert renew', 'Cost review', 'On-call swap'],
  },
];

// One event source per team: an id to find it again, a colour for all its events.
function source(team: (typeof TEAMS)[number], seed: number): EventSourceInput {
  const rand = seeded(seed);
  return {
    id: team.id,
    color: team.color,
    events: Array.from({ length: 12 }, (_, i) => ({
      title: team.items[i % team.items.length]!,
      start: monthDay(1 + Math.floor(rand() * 28)),
      // Priority 1 is most urgent; eventOrder sorts on it before the title.
      extendedProps: { priority: 1 + Math.floor(rand() * 3) },
    })),
  };
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 640, hint: 'Click “+N more” on a busy day to open the popover.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next', center: 'title', right: 'today' },
      // true: as many events as fit in the cell, the rest behind a "+N more" link.
      dayMaxEvents: true,
      eventOrder: 'priority,title',
      eventSources: TEAMS.map((t, i) => source(t, i + 1)),
    }),
  );
  calendar.render();

  // Add or remove a team's whole source.
  const setTeam = (i: number, on: boolean): void => {
    const team = TEAMS[i]!;
    if (on) calendar.addEventSource(source(team, i + 1));
    else calendar.getEventSourceById(team.id)?.remove();
  };
  TEAMS.forEach((t, i) => stage.toggle(t.name, { checked: true, onChange: (on) => setTeam(i, on) }));

  // The card hides one team at a time, so the month thins out and fills again.
  if (stage.preview) {
    stage.every(1800, (i) => {
      const n = i % (TEAMS.length * 2);
      setTeam(n % TEAMS.length, n >= TEAMS.length);
      stage.say(`${n < TEAMS.length ? 'remove' : 'add'} source “${TEAMS[n % TEAMS.length]!.name}”`);
    });
  }

  return stage.dispose;
}
