// options.color replaces the palette the series colours are drawn from
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const values = ['tea', 'coffee', 'juice'].flatMap((drink, d) =>
    ['Mon', 'Tue', 'Wed', 'Thu'].map((day, i) => ({ day, drink, cups: 10 + d * 4 + ((i * 5 + d * 3) % 9) })),
  );
  const dsl = {
    characters: [
      caption('title', 'options.color: a custom palette'),
      {
        type: 'VChart',
        id: 'bar',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: {
          panel: PANEL,
          spec: {
            type: 'bar',
            data: [{ id: 'cups', values }],
            xField: ['day', 'drink'],
            yField: 'cups',
            seriesField: 'drink',
            axes: [
              { orient: 'left', label: { style: { fontSize: 16 } } },
              { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
            ],
            legends: [{ visible: true, orient: 'bottom' }],
          },
          color: ['#7c3aed', '#f59e0b', '#10b981'],
        },
      },
    ],
    acts: [
      {
        id: 'act',
        scenes: [
          {
            id: 'scene',
            actions: [
              captionIn('title'),
              {
                characterId: 'bar',
                characterActions: [{ action: 'appear', payload: { animation: { duration: 1400 } } }],
              },
            ],
          },
        ],
      },
    ],
  } as IStoryDSL;
  const story = new Story(dsl, {
    dom: stage.dom,
    width: 640,
    height: 400,
    scaleX: 'auto',
    scaleY: 'auto',
    background: '#ebecf0',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player);

  return () => stage.dispose();
};

export default mount;
