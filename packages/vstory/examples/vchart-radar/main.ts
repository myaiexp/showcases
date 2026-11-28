// A VChart radar chart as a character
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const skills = ['Speed', 'Power', 'Range', 'Defence', 'Magic', 'Luck'];
  const values = [
    ['Knight', [6, 9, 3, 9, 2, 4]],
    ['Archer', [8, 4, 10, 3, 4, 7]],
  ].flatMap(([hero, scores]) => skills.map((skill, i) => ({ hero, skill, score: (scores as number[])[i]! })));
  const spec = {
    type: 'radar',
    data: [{ id: 'stats', values }],
    categoryField: 'skill',
    valueField: 'score',
    seriesField: 'hero',
    area: { visible: true, style: { fillOpacity: 0.25 } },
    legends: [{ visible: true, orient: 'right' }],
    axes: [
      { orient: 'radius', min: 0, max: 10, grid: { smooth: false } },
      { orient: 'angle', label: { style: { fontSize: 14 } } },
    ],
  };

  const dsl = {
    characters: [
      caption('title', 'type: radar: one polygon per hero'),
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
