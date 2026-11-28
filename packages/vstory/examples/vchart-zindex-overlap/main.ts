// Two overlapping charts: the higher zIndex draws on top, whichever is declared first
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const line = {
    type: 'line',
    data: [{ id: 'l', values: SALES }],
    xField: 'month',
    yField: 'sales',
    axes: [
      { orient: 'left', label: { style: { fontSize: 16 } } },
      { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
    ],
  };
  const pie = {
    type: 'pie',
    data: [{ id: 'p', values: SALES }],
    valueField: 'sales',
    categoryField: 'month',
    outerRadius: 0.9,
  };
  const dsl = {
    characters: [
      caption('title', 'zIndex 3 pie over zIndex 1 line'),
      // Declared first, but zIndex 3 puts it on top.
      {
        type: 'VChart',
        id: 'pie',
        zIndex: 3,
        position: { top: 110, left: 250, width: 230, height: 230 },
        options: { panel: PANEL, spec: pie },
      },
      {
        type: 'VChart',
        id: 'line',
        zIndex: 1,
        position: { top: 60, left: 60, width: 380, height: 300 },
        options: { panel: PANEL, spec: line },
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
                characterId: 'line',
                characterActions: [{ action: 'appear', payload: { animation: { duration: 1000 } } }],
              },
              {
                characterId: 'pie',
                characterActions: [
                  { action: 'appear', startTime: 700, payload: { animation: { duration: 1000 } } },
                ],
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
