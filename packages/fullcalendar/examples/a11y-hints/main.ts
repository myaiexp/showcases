// Accessible Labels with Hints: the same calendar labelled in two vocabularies
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import dayGridPlugin from 'fullcalendar/daygrid';
import listPlugin from 'fullcalendar/list';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Switch the wording and read the labels a screen reader would announce.',
  });

  const panel = stage.aside(stage.preview ? 170 : 240);
  panel.style.cssText += ';font:11px/1.35 ui-monospace,monospace;gap:3px';

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, dayGridPlugin, listPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,listWeek' },
      navLinks: true,
      dayMaxEvents: 1,
      events: [
        { title: 'One', start: at(0, '09:00') },
        { title: 'Two', start: at(0, '10:00') },
        { title: 'Three', start: at(0, '11:00') },
      ],
    }),
  );
  calendar.render();

  const WORDINGS = {
    friendly: {
      prevHint: 'Go back one $0',
      nextHint: 'Go forward one $0',
      todayHint: 'Jump to the current $0',
      viewHint: (text: string, name: string) => (name.startsWith('list') ? 'Agenda list' : `${text} grid`),
      navLinkHint: 'Open $0',
      moreLinkHint: (n: number) => `Show ${n} more events`,
      closeHint: 'Close',
      eventsHint: 'Events',
    },
    terse: {
      prevHint: '$0 back',
      nextHint: '$0 next',
      todayHint: 'now',
      viewHint: '$0',
      navLinkHint: '$0',
      moreLinkHint: '+$0',
      closeHint: 'x',
      eventsHint: 'list',
    },
  };
  type Wording = keyof typeof WORDINGS;

  const apply = (w: Wording) => {
    for (const [k, v] of Object.entries(WORDINGS[w])) calendar.setOption(k as 'prevHint', v as never);
    stage.after(80, () => {
      const labels = [...stage.root.querySelectorAll('[aria-label]')]
        .map((e) => e.getAttribute('aria-label')!)
        .filter((l, i, all) => all.indexOf(l) === i)
        .slice(0, 9);
      panel.replaceChildren(
        ...labels.map((l) => {
          const row = document.createElement('div');
          row.textContent = `aria-label="${l}"`;
          return row;
        }),
      );
      stage.say(`hints: ${w}`);
    });
  };
  stage.select('Hint wording', {
    options: [
      { value: 'friendly' as Wording, label: 'friendly' },
      { value: 'terse' as Wording, label: 'terse' },
    ],
    onChange: apply,
  });
  apply('friendly');
  if (stage.preview) stage.every(2000, (i) => apply(i % 2 ? 'friendly' : 'terse'));

  return stage.dispose;
}
