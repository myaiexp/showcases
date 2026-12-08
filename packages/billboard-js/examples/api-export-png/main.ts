// export(): the chart drawn to a PNG data URL, shown in an <img>
import bb, { areaSpline, exportApi } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const source = stage.pane({ label: 'chart' });
    const copy = stage.pane({ label: 'export() as <img>' });
    const img = document.createElement('img');
    img.style.cssText = 'width:100%;height:100%;object-fit:contain';
    copy.append(img);
    const chart = stage.own(
      bb.generate({
        bindto: source,
        ...exportApi(),
        data: { columns: [['v', ...walk(10, 50, 10, 3)]], type: areaSpline() },
        legend: { show: false },
        point: { show: false },
      }),
    );
    const snap = (): void => {
      chart.export({ mimeType: 'image/png' }, (url: string) => {
        img.src = url;
      });
    };
    stage.after(600, snap);
    stage.every(2600, (i) => {
      chart.load({ columns: [['v', ...walk(10, 50, 10, 30 + i)]] });
      stage.after(900, snap);
    });
    stage.button('export now', { onClick: snap });
    stage.say("chart.export({ mimeType: 'image/png' }, (dataUrl) => img.src = dataUrl)");
  },
  { direction: 'row' },
);
