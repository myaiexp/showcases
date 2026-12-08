// Canvas export: the live canvas frame copied into an <img>
import bb, { canvas, exportApi, line } from 'billboard.js/canvas';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const live = stage.pane({ label: 'canvas chart' });
    const copy = stage.pane({ label: 'export() as <img>' });
    const img = document.createElement('img');
    img.style.cssText = 'width:100%;height:100%;object-fit:contain';
    copy.append(img);
    const chart = stage.own(
      bb.generate({
        bindto: live,
        ...exportApi(),
        render: { mode: canvas() },
        data: { columns: [['v', ...walk(60, 50, 8, 3)]], type: line() },
        axis: { x: { tick: { fit: false, count: 4, format: (x: number | Date) => Math.round(Number(x)) } } },
        point: { show: false },
      legend: { show: false },
        transition: { duration: 0 },
      }),
    );
    const snap = (): void => {
      chart.export({ mimeType: 'image/png' }, (url: string) => {
        img.src = url;
      });
    };
    stage.after(500, snap);
    stage.every(2500, (i) => {
      chart.load({ columns: [['v', ...walk(60, 50, 8, 30 + i)]] });
      stage.after(500, snap);
    });
    stage.button('export now', { onClick: snap });
    stage.say('chart.export() on canvas returns the frame as a data URL');
  },
  { frame: true },
);
