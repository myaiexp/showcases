// A VChart scatter plot as a character
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const values = Array.from({ length: 36 }, (_, i) => {
    const group = ['A', 'B', 'C'][i % 3]!;
    const x = ((i * 37) % 100) / 10 + (i % 3) * 2;
    return { x, y: 2 + x * 0.6 + ((i * 53) % 17) / 3 - (i % 3), size: 4 + ((i * 7) % 6), group };
  });
  const spec = {
    type: 'scatter',
    data: [{ id: 'dots', values }],
    xField: 'x',
    yField: 'y',
    sizeField: 'size',
    size: [8, 24],
    seriesField: 'group',
    legends: [{ visible: true, orient: 'bottom' }],
    axes: [
      { orient: 'left', label: { style: { fontSize: 16 } } },
      { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
    ].map((a) => ({ ...a, type: 'linear' })),
  };

  const dsl = {
    characters: [
      caption('title', 'type: scatter with sizeField'),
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
