// A VChart rose chart as a character
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const values = ['N', 'E', 'S', 'W'].flatMap((dir, d) =>
    ['light', 'strong'].map((wind, w) => ({ dir, wind, hours: 6 + ((d * 5 + w * 7) % 9) })),
  );
  const spec = {
    type: 'rose',
    data: [{ id: 'wind', values }],
    categoryField: 'dir',
    valueField: 'hours',
    seriesField: 'wind',
    outerRadius: 0.9,
    legends: [{ visible: true, orient: 'right' }],
    axes: [{ orient: 'angle', label: { style: { fontSize: 14 } } }],
  };

  const dsl = {
    characters: [
      caption('title', 'type: rose: stacked radial bars'),
      {
        type: 'VChart',
        id: 'chart',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: { panel: PANEL, spec },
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
                characterId: 'chart',
                characterActions: [{ action: 'appear', payload: { animation: { duration: 1500 } } }],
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
