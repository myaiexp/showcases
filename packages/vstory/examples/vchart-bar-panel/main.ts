// A VChart bar chart with a rounded panel and padding inside it
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const dsl = {
    characters: [
      caption('title', 'options.panel + options.padding'),
      {
        type: 'VChart',
        id: 'bar',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: {
          panel: { ...PANEL, fill: '#fffaf0', stroke: '#e0c9a6', lineWidth: 2 },
          padding: { left: 24, top: 24, right: 24, bottom: 16 },
          spec: {
            type: 'bar',
            data: [{ id: 'sales', values: SALES }],
            xField: 'month',
            yField: 'sales',
            bar: { style: { cornerRadius: 4 } },
          },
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
                characterActions: [{ action: 'appear', payload: { animation: { duration: 1200 } } }],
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
