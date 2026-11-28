// options.dataGroupStyle styles every group's bars, and one group on its own
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const values = ['2023', '2024'].flatMap((year, y) =>
    ['Mon', 'Tue', 'Wed', 'Thu'].map((day, i) => ({
      day,
      year,
      visits: 14 + y * 6 + ((i * 7 + y * 3) % 10),
    })),
  );
  const dsl = {
    characters: [
      caption('title', 'options.dataGroupStyle: all groups, then "2024"'),
      {
        type: 'VChart',
        id: 'bar',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: {
          panel: PANEL,
          spec: {
            type: 'bar',
            data: [{ id: 'visits', values }],
            xField: ['day', 'year'],
            yField: 'visits',
            seriesField: 'year',
            axes: [
              { orient: 'left', label: { style: { fontSize: 16 } } },
              { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
            ],
          },
          dataGroupStyle: {
            // The key _STORY_ALL_DATA_GROUP stands for every value of the seriesField.
            _STORY_ALL_DATA_GROUP: {
              bar: { style: { cornerRadius: 8 } },
              label: { visible: true, style: { fontSize: 14 } },
            },
            // A key that is one seriesField value styles just that group.
            2024: {
              bar: { style: { fill: '#ea580c' } },
              label: { style: { fill: '#ea580c', fontWeight: 'bold' } },
            },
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
