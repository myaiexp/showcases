// A VChart line chart with three series as a character
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const values = ['Oslo', 'Rome', 'Cairo'].flatMap((city, c) =>
    months.map((month, i) => ({ month, city, temp: [-2, 11, 24][c]! + [0, 2, 6, 9, 13, 16][i]! - c * 2 })),
  );
  const spec = {
    type: 'line',
    data: [{ id: 'temps', values }],
    xField: 'month',
    yField: 'temp',
    seriesField: 'city',
    legends: [{ visible: true, orient: 'bottom' }],
    axes: [
      { orient: 'left', label: { style: { fontSize: 16 } } },
      { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
    ],
  };

  const dsl = {
    characters: [
      caption('title', 'type: line with seriesField'),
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
