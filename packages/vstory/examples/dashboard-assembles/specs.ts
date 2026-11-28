// The five VChart specs the Basic DSL tutorial assembles into its dashboard
import { monthlyByType } from '../../shared/random.ts';

export const mockData = monthlyByType();

export const bar1 = {
  type: 'bar',
  data: [{ id: 'id0', values: mockData }],
  xField: ['month', 'type'],
  yField: 'value',
  seriesField: 'type',
  legends: { visible: true },
};

export const area1 = {
  type: 'area',
  data: [{ id: 'id0', values: mockData.filter((item) => item.type !== 'C') }],
  xField: 'month',
  yField: 'value',
  seriesField: 'type',
  line: { style: { curveType: 'monotone' } },
  legends: { visible: true },
};

export const radar1 = {
  type: 'radar',
  data: [{ values: mockData }],
  categoryField: 'month',
  valueField: 'value',
  seriesField: 'type',
  point: { visible: false },
  area: { visible: true, style: { fillOpacity: 0.15, curveType: 'catmullRomClosed', curveTension: 0.6 } },
  line: { visible: true, style: { curveType: 'catmullRomClosed', curveTension: 0.6 } },
  legends: { visible: true, orient: 'top' },
};

export const rose1 = {
  type: 'rose',
  data: [{ values: mockData }],
  categoryField: 'month',
  valueField: 'value',
  seriesField: 'type',
  outerRadius: 1,
  stack: true,
  legends: [{ visible: true }],
  axes: [{ orient: 'angle', bandPadding: 0.02 }],
};

export const gauge1 = {
  type: 'gauge',
  data: [{ id: 'id0', values: [{ type: 'Target A', value: 0.6 }] }],
  categoryField: 'type',
  valueField: 'value',
  outerRadius: 0.8,
  innerRadius: 0.5,
  startAngle: -225,
  endAngle: 45,
};
