// A table's appear effect, scale by default and swapped in the panel
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { heading, note, select } from '../../shared/panel.ts';
import { ROWS, COLS, caption, captionIn } from '../../shared/charts-story.ts';

const EFFECTS = ['scale', 'wipe', 'move', 'fade'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panel: true });

  const play = (effect: string): void => {
    const live = stage.current();
    if (live) stage.release(live.story);
    const dsl = {
      characters: [
        caption('title', `appear: effect '${effect}'`),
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
                // wipe reads its direction from the animation block; right (the default) and top work.
                {
                  characterId: 't',
                  characterActions: [
                    {
                      action: 'appear',
                      payload: {
                        animation: { duration: 1500, effect, ...(effect === 'wipe' ? { from: 'top' } : {}) },
                      },
                    },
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
  };

  heading(stage.panel, 'Appear effect');
  select(stage.panel, 'effect', EFFECTS, 'scale', play);
  note(stage.panel, 'Table appear shares the effect names of the component characters.');
  play('scale');

  return () => stage.dispose();
};

export default mount;
