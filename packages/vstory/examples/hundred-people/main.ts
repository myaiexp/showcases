// A unit chart of 100 people, recoloured step by step as captions tell the story
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const BLUE = '#3b82f6';
const AMBER = '#f59e0b';
const GREY = '#cbd5e1';

/** A Unit `units` list: each entry styles the units in [from, to). */
const ranges = (...parts: [number, number | undefined, string][]) =>
  parts.map(([from, to, fill]) => ({
    range: to === undefined ? [from] : [from, to],
    style: { symbolType: 'circle', fill },
  }));

const text = (
  id: string,
  top: number,
  value: string,
  fontSize: number,
  fill = '#0f172a',
  weight = 'normal',
) => ({
  type: 'Text',
  id,
  zIndex: 2,
  position: { top, left: 520, width: 400, height: fontSize * 1.3 },
  options: {
    graphic: { text: value, fontSize, fill, fontWeight: weight, textAlign: 'left', textBaseline: 'top' },
  },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const characters = [
    {
      type: 'Unit',
      id: 'people',
      zIndex: 1,
      position: { top: 40, left: 40, width: 460, height: 460 },
      options: {
        graphic: {
          fill: '#ffffff',
          padding: { top: 30, bottom: 30, right: 30, left: 30 },
          count: 100,
          units: ranges([0, undefined, GREY]),
          gap: [0.35, 0.35],
          aspect: 1,
          direction: 'horizontal',
        },
      },
    },
    text('headline', 60, 'Out of 100 people…', 34, '#0f172a', 'bold'),
    text('n1', 150, '62', 72, BLUE, 'bold'),
    text('t1', 240, 'read the news on a phone', 24, '#334155'),
    text('n2', 300, '19', 72, AMBER, 'bold'),
    text('t2', 390, 'still prefer paper', 24, '#334155'),
    text('t3', 450, 'and 19 do not follow the news.', 24, '#64748b'),
  ];

  const show = (id: string, startTime: number, effect = 'move') => ({
    characterId: id,
    characterActions: [{ action: 'appear', startTime, payload: { animation: { duration: 600, effect } } }],
  });
  // The style action replaces the Unit's `units` list and animates the change.
  const recolour = (startTime: number, units: object[]) => ({
    action: 'style',
    startTime,
    payload: { animation: { duration: 1200, easing: 'cubicInOut', effect: 'default' }, graphic: { units } },
  });

  const acts = [
    {
      id: 'story',
      scenes: [
        {
          id: 'all',
          actions: [
            {
              characterId: 'people',
              characterActions: [
                {
                  action: 'appear',
                  payload: { animation: { duration: 1200, easing: 'linear', effect: 'default' } },
                },
                recolour(2200, ranges([0, 62, BLUE], [62, undefined, GREY])),
                recolour(4200, ranges([0, 62, BLUE], [62, 81, AMBER], [81, undefined, GREY])),
              ],
            },
            show('headline', 600, 'fade'),
            show('n1', 2200),
            show('t1', 2500),
            show('n2', 4200),
            show('t2', 4500),
            show('t3', 5600, 'fade'),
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
