// options.theme, panel and padding style a table's frame
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { ROWS, COLS, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const dsl = {
    characters: [
      caption('title', `options.theme, panel and padding`),
      {
        type: 'VTable',
        id: 't',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: {
          spec: { records: ROWS, columns: COLS, widthMode: 'standard', defaultRowHeight: 38 },
          initOption: {
            interactive: true,
            animation: false,
            disableTriggerEvent: true,
            disableDirtyBounds: true,
          },
          panel: { fill: '#1e293b', cornerRadius: 12, shadowColor: 'rgba(0,0,0,0.25)', shadowBlur: 14 },
          padding: [14, 14, 14, 14],
          theme: {
            headerStyle: { bgColor: '#38bdf8', color: '#0c4a6e', fontWeight: 'bold' },
            bodyStyle: { bgColor: '#334155', color: '#e2e8f0' },
            frameStyle: { borderColor: '#64748b', borderLineWidth: 1 },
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
                characterId: 't',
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
