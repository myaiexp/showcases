// Speedometer: a gauge with a needle, range ticks and a colour that steps with the value
import bb, { gauge } from 'billboard.js';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['speed', 62]], type: gauge() },
      gauge: {
        min: 0,
        max: 160,
        units: 'km/h',
        // The needle shows the value, so the arc label is the title instead.
        label: { show: false },
        title: '{=NEEDLE_VALUE} km/h',
        width: stage.preview ? 18 : 34,
      },
      arc: {
        cornerRadius: { ratio: 0.2 },
        needle: {
          show: true,
          color: '#e8ecf4',
          length: 82,
          bottom: { width: stage.preview ? 8 : 14, rx: 2, ry: 2 },
        },
        // Tick labels around the arc at fixed speeds.
        rangeText: { values: [0, 40, 80, 120, 160], unit: 'absolute', fixed: true },
      },
      // The arc's colour is picked by which threshold the value passed.
      color: {
        pattern: ['#2fb38f', '#9fcf3a', '#f2b632', '#ef7d2d', '#e0524d'],
        threshold: { unit: 'value', values: [40, 80, 110, 135, 160] },
      },
      legend: { show: false },
      transition: { duration: 900 },
    }),
  );

  const rand = seeded(5);
  let v = 62;
  const drive = (): void => {
    v = Math.round(Math.min(158, Math.max(4, v + (rand() - 0.45) * 60)));
    chart.load({ columns: [['speed', v]] });
  };
  stage.every(1500, drive);
  stage.slider('Speed', {
    min: 0,
    max: 160,
    step: 1,
    value: v,
    onInput: (s) => {
      v = s;
      chart.load({ columns: [['speed', s]] });
    },
  });
  stage.say('arc.needle + arc.rangeText + color.threshold on a gauge');
});
