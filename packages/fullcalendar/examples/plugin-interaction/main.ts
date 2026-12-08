// The Interaction Plugin: editable: true is ignored until the plugin is loaded
import { Calendar } from 'fullcalendar';
import classicTheme from 'fullcalendar/themes/classic';
import timeGridPlugin from 'fullcalendar/timegrid';
import interactionPlugin from 'fullcalendar/interaction';
import 'fullcalendar/themes/classic/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    hint: 'Both calendars say editable: true. Try to drag the event, then click it.',
  });
  let withInteraction = false;

  const build = () => {
    const calendar = stage.own(
      new Calendar(stage.root, {
        ...stage.options,
        // eventClick works either way; drag-and-drop only with interactionPlugin
        plugins: withInteraction ? [classicTheme, timeGridPlugin, interactionPlugin] : [classicTheme, timeGridPlugin],
        initialView: 'timeGridWeek',
        headerToolbar: { left: 'prev,next', center: 'title', right: '' },
        slotMinTime: '08:00',
        slotMaxTime: '16:00',
        expandRows: true,
        editable: true,
        events: [{ id: 'm', title: 'Meeting', start: at(1, '10:00'), end: at(1, '11:30'), color: '#2563eb' }],
        eventClick: (i) => stage.log(`eventClick: ${i.event.title} (no plugin needed)`),
        eventDrop: (i) => stage.log(`eventDrop: ${i.event.startStr.slice(5, 16)}`),
      }),
    );
    calendar.render();
    stage.say(withInteraction ? 'interaction plugin loaded: drag works' : 'no interaction plugin: events stay put');
    return calendar;
  };
  let calendar = build();
  const rebuild = (on: boolean) => {
    withInteraction = on;
    stage.drop(calendar);
    calendar = build();
  };
  stage.toggle('interaction plugin', { checked: false, onChange: rebuild });
  // A card alternates the two builds; the caption says which one is showing.
  if (stage.preview) stage.every(1800, (i) => rebuild(i % 2 === 0));

  return stage.dispose;
}
