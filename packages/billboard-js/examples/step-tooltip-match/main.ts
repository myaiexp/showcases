// line.step.tooltipMatch: the tooltip follows the hovered step, not the nearest point
import bb, { step } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  // The 4.1.5 type definitions leave tooltipMatch out, so the options sit in a variable.
  const stepOptions = { type: 'step-after', tooltipMatch: true } as const;
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: step(), columns: [['price', 40, 40, 70, 70, 55, 90, 90]] },
      line: { step: stepOptions },
      legend: { show: false },
    }),
  );

  stage.every(1100, (i) => chart.tooltip.show({ index: i % 7 }));
  stage.say(stage.preview ? 'step-after + tooltipMatch: true' : 'Hover the chart: with tooltipMatch the tooltip shows the value of the step you are over.');
});
