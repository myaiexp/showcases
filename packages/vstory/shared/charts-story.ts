// Shared data and the caption for the chart, action and table examples
import './charts-table.css';

/** The white card the docs put behind a chart (`options.panel`). */
export const PANEL = {
  fill: '#ffffff',
  shadowColor: 'rgba(0, 0, 0, 0.08)',
  shadowBlur: 10,
  shadowOffsetX: 4,
  shadowOffsetY: 4,
  cornerRadius: 8,
};

/** The same data most examples draw: five months of sales. */
export const SALES = [
  { month: 'Mon', sales: 22 },
  { month: 'Tue', sales: 38 },
  { month: 'Wed', sales: 25 },
  { month: 'Thu', sales: 29 },
  { month: 'Fri', sales: 13 },
];

/** A short caption in the story, as a Text character that appears with the chart. */
export function caption(id: string, text: string) {
  return {
    type: 'Text',
    id,
    zIndex: 5,
    position: { top: 14, left: 40, width: 560, height: 30 },
    options: {
      graphic: { text, fontSize: 18, fontWeight: 'bold', fill: '#2b2f3a', textAlign: 'left', textBaseline: 'top' },
    },
  };
}

/** The appear action for the caption, starting at `startTime`. */
export function captionIn(id: string, startTime = 0) {
  return {
    characterId: id,
    characterActions: [{ action: 'appear', startTime, payload: { animation: { duration: 400, effect: 'fade' } } }],
  };
}

/** Rows and columns the table examples share: a small product list. */
export const ROWS = [
  { name: 'Anvil', region: 'North', units: 120, revenue: 2400 },
  { name: 'Bolt', region: 'South', units: 560, revenue: 1120 },
  { name: 'Clamp', region: 'North', units: 210, revenue: 1890 },
  { name: 'Drill', region: 'East', units: 75, revenue: 4125 },
  { name: 'Eyelet', region: 'West', units: 980, revenue: 490 },
  { name: 'File', region: 'South', units: 305, revenue: 1525 },
  { name: 'Gasket', region: 'East', units: 430, revenue: 860 },
];

export const COLS = [
  { field: 'name', title: 'Product', width: 150 },
  { field: 'region', title: 'Region', width: 130 },
  { field: 'units', title: 'Units', width: 130 },
  { field: 'revenue', title: 'Revenue', width: 150 },
];
