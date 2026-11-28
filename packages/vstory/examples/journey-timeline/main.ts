// A timeline steps through five years while each year's milestone swaps in below it
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { icon, type IconName } from '../../shared/images.ts';

const milestones: { year: string; text: string; icon: IconName; color: string }[] = [
  { year: '2021', text: 'Two founders, one spreadsheet', icon: 'user', color: '#6366f1' },
  { year: '2022', text: 'First thousand customers', icon: 'star', color: '#f59e0b' },
  { year: '2023', text: 'Offices on three continents', icon: 'globe', color: '#0ea5e9' },
  { year: '2024', text: 'Carbon neutral operations', icon: 'leaf', color: '#22c55e' },
  { year: '2025', text: 'Profitable, at last', icon: 'coin', color: '#eab308' },
];
const STEP = 1600; // ms between timeline steps

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const characters = [
    {
      type: 'Text',
      id: 'title',
      zIndex: 2,
      position: { top: 40, left: 480, width: 900, height: 50 },
      options: {
        graphic: {
          text: 'How we got here',
          fontSize: 40,
          fontWeight: 'bold',
          fill: '#f8fafc',
          textAlign: 'center',
          textBaseline: 'top',
        },
      },
    },
    {
      type: 'Timeline',
      id: 'timeline',
      zIndex: 1,
      position: { top: 140, left: 60, width: 840, height: 100 },
      options: {
        graphic: {
          times: milestones.map((m) => ({ label: m.year, desc: '' })),
          labelStyle: { fontSize: 18, fill: '#94a3b8' },
          activeLabelStyle: { fontSize: 24, fontWeight: 'bold', fill: '#f8fafc' },
          symbolStyle: { fill: '#334155' },
          activeSymbolStyle: { size: 22, fill: '#38bdf8' },
          lineStyle: { stroke: '#334155' },
          activeLineStyle: { stroke: '#38bdf8' },
        },
      },
    },
    // One icon and one caption per year, stacked in the same place; each shows in its turn.
    ...milestones.flatMap((m, i) => [
      {
        type: 'Image',
        id: `icon${i}`,
        zIndex: 2,
        position: { top: 290, left: 430, width: 100, height: 100 },
        options: { graphic: { image: icon(m.icon, m.color) } },
      },
      {
        type: 'Text',
        id: `text${i}`,
        zIndex: 2,
        position: { top: 420, left: 480, width: 900, height: 40 },
        options: {
          graphic: { text: m.text, fontSize: 30, fill: '#e2e8f0', textAlign: 'center', textBaseline: 'top' },
        },
      },
    ]),
  ];

  const at = (t: number, action: string, effect: string, duration = 500) => ({
    action,
    startTime: t,
    payload: { animation: { duration, effect, easing: 'cubicOut' } },
  });

  const acts = [
    {
      id: 'journey',
      scenes: [
        {
          id: 'years',
          actions: [
            { characterId: 'title', characterActions: [at(0, 'appear', 'fade', 600)] },
            {
              characterId: 'timeline',
              characterActions: [
                at(300, 'appear', 'default', 1200),
                // Each 'state' action with effect 'forward' moves the active point one year on;
                // no year is active before the first one.
                ...milestones.map((_, i) => at(1600 + i * STEP, 'state', 'forward', 600)),
              ],
            },
            ...milestones.flatMap((_, i) => {
              const start = 1600 + i * STEP;
              const last = i === milestones.length - 1;
              return [
                {
                  characterId: `icon${i}`,
                  characterActions: [
                    at(start, 'appear', 'scale'),
                    ...(last ? [] : [at(start + STEP - 300, 'disappear', 'fade', 300)]),
                  ],
                },
                {
                  characterId: `text${i}`,
                  characterActions: [
                    at(start, 'appear', 'move'),
                    ...(last ? [] : [at(start + STEP - 300, 'disappear', 'fade', 300)]),
                  ],
                },
              ];
            }),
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
    background: '#0f172a',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player, 2500);

  return () => stage.dispose();
};

export default mount;
