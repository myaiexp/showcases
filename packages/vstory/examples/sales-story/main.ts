// A narrated chart: title, bars one by one, the leader highlighted, then next year's data
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const thisYear = [
  { region: 'North', sales: 38 },
  { region: 'East', sales: 29 },
  { region: 'South', sales: 22 },
  { region: 'West', sales: 13 },
];
const nextYear = [
  { region: 'North', sales: 31 },
  { region: 'East', sales: 44 },
  { region: 'South', sales: 27 },
  { region: 'West', sales: 19 },
];

const caption = (id: string, text: string) => ({
  type: 'Text',
  id,
  zIndex: 2,
  position: { top: 470, left: 60, width: 840, height: 40 },
  options: { graphic: { text, fontSize: 26, fill: '#334155', textAlign: 'left', textBaseline: 'top' } },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const characters = [
    {
      type: 'Text',
      id: 'title',
      zIndex: 2,
      position: { top: 36, left: 60, width: 840, height: 50 },
      options: {
        graphic: {
          text: 'Sales by region',
          fontSize: 40,
          fontWeight: 'bold',
          fill: '#0f172a',
          textAlign: 'left',
          textBaseline: 'top',
        },
      },
    },
    {
      type: 'VChart',
      id: 'bars',
      zIndex: 1,
      position: { top: 100, left: 60, width: 840, height: 350 },
      options: {
        panel: { fill: '#ffffff', cornerRadius: 12, shadowColor: 'rgba(0, 0, 0, 0.08)', shadowBlur: 16 },
        spec: {
          type: 'bar',
          data: [{ id: 'sales', values: thisYear }],
          xField: 'region',
          yField: 'sales',
          label: { visible: true },
          bar: { style: { fill: '#3b82f6', cornerRadius: 6 } },
        },
      },
    },
    caption('caption1', 'North leads this year with 38 units.'),
    caption('caption2', 'Next year East overtakes it, and every region grows but North.'),
  ];

  const highlight = (region: string) => ({
    action: 'highlight',
    payload: {
      id: 'sales',
      value: { region },
      inverse: true, // restyle every bar except this one
      style: { fillOpacity: 0.25 },
      animation: { duration: 500, easing: 'cubicOut' },
    },
  });

  const acts = [
    {
      id: 'story',
      scenes: [
        {
          id: 'intro',
          actions: [
            {
              characterId: 'title',
              characterActions: [
                { action: 'appear', payload: { animation: { duration: 1200, effect: 'typewriter' } } },
              ],
            },
            {
              characterId: 'bars',
              characterActions: [
                {
                  action: 'appear',
                  startTime: 400,
                  payload: { animation: { duration: 1200, oneByOne: true } },
                },
              ],
            },
          ],
        },
        {
          id: 'leader',
          actions: [
            // Started a little late, so it cannot cut short the last bar's grow.
            { characterId: 'bars', characterActions: [{ ...highlight('North'), startTime: 900 }] },
            {
              characterId: 'caption1',
              characterActions: [
                { action: 'appear', payload: { animation: { duration: 600, effect: 'move' } } },
              ],
            },
          ],
        },
        {
          id: 'next-year',
          delay: 1400, // hold on the highlighted chart before moving on
          actions: [
            {
              characterId: 'bars',
              characterActions: [
                { action: 'update', payload: { id: 'sales', values: nextYear } },
                { ...highlight('East'), startTime: 900 },
              ],
            },
            {
              characterId: 'caption1',
              characterActions: [
                { action: 'disappear', payload: { animation: { duration: 400, effect: 'fade' } } },
              ],
            },
            {
              characterId: 'caption2',
              characterActions: [
                {
                  action: 'appear',
                  startTime: 400,
                  payload: { animation: { duration: 600, effect: 'move' } },
                },
              ],
            },
          ],
        },
      ],
    },
  ];

  // The 0.0.26 typings lack some fields the docs use (traps.md), hence the assertion.
  const story = new Story({ characters, acts } as IStoryDSL, {
    dom: stage.dom,
    width: 960,
    height: 540,
    scaleX: 'auto',
    scaleY: 'auto',
    background: '#f1f5f9',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player, 3000);

  return () => stage.dispose();
};

export default mount;
