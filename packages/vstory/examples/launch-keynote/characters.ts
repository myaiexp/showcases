// The keynote's cast: title slide, three feature cards and a growth chart
import { icon, type IconName } from '../../shared/images.ts';

const text = (id: string, top: number, value: string, fontSize: number, fill: string, weight = 'normal') => ({
  type: 'Text',
  id,
  zIndex: 3,
  position: { top, left: 80, width: 800, height: fontSize * 1.4 },
  options: {
    graphic: { text: value, fontSize, fill, fontWeight: weight, textAlign: 'left', textBaseline: 'top' },
  },
});

/** With textAlign 'center', a Text character's left is the centre line of its text. */
const centered = (c: ReturnType<typeof text>) => ({
  ...c,
  position: { ...c.position, left: 480 },
  options: { graphic: { ...c.options.graphic, textAlign: 'center' } },
});

const card = (i: number, name: IconName, label: string, color: string) => [
  {
    type: 'Rect',
    id: `card${i}`,
    zIndex: 2,
    position: { top: 190, left: 80 + i * 275, width: 250, height: 220 },
    options: {
      graphic: { fill: '#1e293b', cornerRadius: 18, stroke: color, lineWidth: 2 },
      text: { text: label, fill: '#e2e8f0', fontSize: 24, textAlign: 'center', textBaseline: 'bottom' },
      padding: { top: 0, bottom: 30, left: 0, right: 0 },
    },
  },
  {
    type: 'Image',
    id: `icon${i}`,
    zIndex: 3,
    position: { top: 225, left: 165 + i * 275, width: 80, height: 80 },
    options: { graphic: { image: icon(name, color) } },
  },
];

export const characters = [
  {
    type: 'Image',
    id: 'logo',
    zIndex: 3,
    position: { top: 150, left: 420, width: 120, height: 120 },
    options: { graphic: { image: icon('globe', '#38bdf8') } },
  },
  centered(text('title', 290, 'Meet Orbit', 72, '#f8fafc', 'bold')),
  centered(text('subtitle', 390, 'The planner that plans itself', 30, '#94a3b8')),
  text('features', 90, 'Three things it does', 40, '#f8fafc', 'bold'),
  ...card(0, 'bolt', 'Fast', '#f59e0b'),
  ...card(1, 'leaf', 'Light', '#22c55e'),
  ...card(2, 'star', 'Loved', '#ec4899'),
  text('growth', 60, 'Teams using Orbit', 40, '#f8fafc', 'bold'),
  {
    type: 'VChart',
    id: 'chart',
    zIndex: 2,
    position: { top: 130, left: 80, width: 800, height: 360 },
    options: {
      panel: { fill: '#1e293b', cornerRadius: 18 },
      spec: {
        type: 'area',
        data: [
          {
            id: 'teams',
            values: [
              { q: 'Q1', teams: 120 },
              { q: 'Q2', teams: 310 },
              { q: 'Q3', teams: 640 },
              { q: 'Q4', teams: 1180 },
            ],
          },
        ],
        xField: 'q',
        yField: 'teams',
        theme: 'dark',
        background: 'transparent',
        point: { style: { fill: '#38bdf8', size: 12 } },
        line: { style: { stroke: '#38bdf8', lineWidth: 4, curveType: 'monotone' } },
        area: { style: { fill: '#38bdf8', fillOpacity: 0.2, curveType: 'monotone' } },
        label: { visible: true, style: { fill: '#e2e8f0', fontSize: 18 } },
      },
    },
  },
];
