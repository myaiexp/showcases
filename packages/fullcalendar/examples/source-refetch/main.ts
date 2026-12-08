// Refetch One Source: only the sensor feed is asked again
import { Calendar } from 'fullcalendar';
import formaTheme from 'fullcalendar/themes/forma';
import timeGridPlugin from 'fullcalendar/timegrid';
import 'fullcalendar/themes/forma/theme.css';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { at } from '../../shared/dates.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Refetch the sensor source; the staff rota is not asked again.' });
  let reading = 0;
  let rotaCalls = 0;

  const calendar = stage.own(
    new Calendar(stage.root, {
      ...stage.options,
      plugins: [formaTheme, timeGridPlugin],
      initialView: 'timeGridDay',
      headerToolbar: { left: 'prev,next', center: 'title', right: '' },
      slotMinTime: '08:00',
      slotMaxTime: '16:00',
      expandRows: true,
      eventSources: [
        {
          id: 'sensor',
          color: '#f97316',
          events: (_info, success) => {
            reading++;
            const hour = 9 + (reading % 5);
            success([
              {
                title: `Reading #${reading}`,
                start: at(0, `${String(hour).padStart(2, '0')}:00`),
                end: at(0, `${String(hour).padStart(2, '0')}:45`),
              },
            ]);
          },
        },
        {
          id: 'rota',
          color: '#6366f1',
          events: (_info, success) => {
            rotaCalls++;
            success([{ title: 'Front desk: Aino', start: at(0, '08:00'), end: at(0, '12:00') }]);
          },
        },
      ],
    }),
  );
  calendar.render();

  const refetchSensor = () => {
    calendar.getEventSourceById('sensor')?.refetch();
    stage.say(`sensor fetched ${reading}x, rota ${rotaCalls}x`);
  };
  stage.button('Refetch sensor source', { onClick: refetchSensor });
  stage.button('Refetch everything', { onClick: () => calendar.refetchEvents() });
  if (stage.preview) stage.every(1500, refetchSensor);

  return stage.dispose;
}
