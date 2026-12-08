// Add and Remove Event Sources: team layers switched on and off
import { Calendar } from 'fullcalendar';
import monarchTheme from 'fullcalendar/themes/monarch';
import dayGridPlugin from 'fullcalendar/daygrid';
import 'fullcalendar/themes/monarch/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { day } from '../../shared/dates.ts';

const LAYERS = {
  eng: {
    color: '#38bdf8',
    events: [
      { title: 'Deploy', start: day(0) },
      { title: 'Oncall swap', start: day(3) },
    ],
  },
  sales: {
    color: '#fbbf24',
    events: [
      { title: 'QBR', start: day(1) },
      { title: 'Demo', start: day(4) },
    ],
  },
  people: {
    color: '#34d399',
    events: [
      { title: 'Interviews', start: day(2) },
      { title: 'Offsite', start: day(5) },
    ],
  },
};
type Layer = keyof typeof LAYERS;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Each switch adds or removes one whole event source.' });

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [monarchTheme, dayGridPlugin],
      initialView: 'dayGridWeek',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
    }),
  );
  calendar.render();

  const setLayer = (name: Layer, on: boolean) => {
    if (on && !calendar.getEventSourceById(name)) {
      // addEventSource returns the Event Source object
      calendar.addEventSource({ id: name, ...LAYERS[name] });
    } else if (!on) {
      calendar.getEventSourceById(name)?.remove();
    }
    stage.say(`${on ? 'added' : 'removed'} ${name}: ${calendar.getEventSources().length} sources`);
  };
  (Object.keys(LAYERS) as Layer[]).forEach((name) =>
    stage.toggle(name, { checked: false, onChange: (v) => setLayer(name, v) }),
  );
  setLayer('eng', true);
  if (stage.preview) {
    const order: [Layer, boolean][] = [
      ['sales', true],
      ['people', true],
      ['eng', false],
      ['sales', false],
      ['eng', true],
    ];
    stage.every(1300, (i) => setLayer(...order[i % order.length]!));
  }

  return stage.dispose;
}
