// Destroy and Restore: destroy() empties the container; new Calendar refills
import { Calendar } from 'fullcalendar';
import pulseTheme from 'fullcalendar/themes/pulse';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/pulse/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let calendar: Calendar | null = null;

  const create = (): void => {
    calendar = stage.own(
      new Calendar(stage.root, {
        ...stage.options,
        plugins: [pulseTheme, dayGridPlugin],
        initialView: 'dayGridMonth',
        headerToolbar: { left: 'prev,next', center: 'title', right: '' },
        events: [
          { title: 'Concert', start: day(1) },
          { title: 'Festival', start: day(4), end: day(7) },
        ],
      }),
    );
    calendar.render();
    stage.say('new Calendar(el, …).render()');
  };
  // stage.drop() calls calendar.destroy() and stops owning it.
  const destroy = (): void => {
    if (!calendar) return;
    stage.drop(calendar);
    calendar = null;
    stage.say(`calendar.destroy(): ${stage.root.children.length} children left in the container`);
  };
  create();

  stage.button('destroy()', { onClick: destroy });
  stage.button('new Calendar', { onClick: () => calendar ?? create() });

  if (stage.preview) stage.every(1800, (i) => (i % 2 ? create() : destroy()));

  return stage.dispose;
}
