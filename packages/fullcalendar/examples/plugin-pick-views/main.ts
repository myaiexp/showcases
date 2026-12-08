// Pick Your Plugins
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import timeGridPlugin from 'fullcalendar/timegrid';
import listPlugin from 'fullcalendar/list';
import multiMonthPlugin from 'fullcalendar/multimonth';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at, day } from '../../shared/dates.ts';

const VIEWS = [
  { key: 'dayGrid', plugin: dayGridPlugin, view: 'dayGridMonth' },
  { key: 'timeGrid', plugin: timeGridPlugin, view: 'timeGridWeek' },
  { key: 'list', plugin: listPlugin, view: 'listWeek' },
  { key: 'multiMonth', plugin: multiMonthPlugin, view: 'multiMonthYear' },
] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Toggle a plugin: its view button appears or vanishes, and the calendar rebuilds.',
  });
  const enabled = new Set<string>(['dayGrid', 'list']);

  const build = () => {
    const chosen = VIEWS.filter((v) => enabled.has(v.key));
    const calendar = stage.own(
      new Calendar(stage.root, {
        ...stage.options,
        // the theme is a plugin too; the view plugins are what is being chosen
        plugins: [monarchTheme, ...chosen.map((v) => v.plugin)],
        initialView: chosen[0]?.view,
        headerToolbar: { left: 'prev,next', center: 'title', right: chosen.map((v) => v.view).join(',') },
        events: [
          { title: 'Kickoff', start: at(0, '09:00'), end: at(0, '10:30') },
          { title: 'Review', start: at(1, '14:00'), end: at(1, '15:00') },
          { title: 'Trip', start: day(3), end: day(6) },
        ],
      }),
    );
    calendar.render();
    stage.say(`plugins: ${chosen.map((v) => v.key).join(', ') || 'none'}`);
    return calendar;
  };
  let calendar = build();
  const rebuild = () => {
    stage.drop(calendar);
    calendar = build();
  };
  for (const v of VIEWS) {
    stage.toggle(`${v.key} plugin`, {
      checked: enabled.has(v.key),
      onChange: (on) => {
        if (on) enabled.add(v.key);
        else enabled.delete(v.key);
        rebuild();
      },
    });
  }
  if (stage.preview) {
    const sets = [['dayGrid', 'list'], ['dayGrid', 'timeGrid'], ['timeGrid', 'list', 'multiMonth'], ['dayGrid']];
    stage.every(2200, (i) => {
      enabled.clear();
      sets[(i + 1) % sets.length]!.forEach((k) => enabled.add(k));
      rebuild();
    });
  }

  return stage.dispose;
}
