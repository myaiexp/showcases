// A playground: choose an appear effect, easing and duration; the story is rebuilt
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { select, slider } from '../../shared/panel.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { caption, captionIn, type Config } from '../../shared/comp-kit.ts';

const EFFECTS = ['fade', 'scale', 'wipe', 'move', 'clipRange'] as const;
const EASINGS = ['linear', 'cubicOut', 'backOut', 'bounceOut', 'elasticOut', 'expoInOut'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panel: true });
  let effect: string = 'scale';
  let easing: string = 'backOut';
  let duration = 1200;

  const make = (): void => {
    const characters: Config[] = [
      {
        type: 'Rect',
        id: 'box',
        zIndex: 1,
        position: { left: 170, top: 90, width: 300, height: 170 },
        options: {
          graphic: { fill: '#6366f1', cornerRadius: 16, stroke: false },
          text: {
            text: effect,
            fontSize: 32,
            fontWeight: 'bold',
            fill: '#fff',
            textAlign: 'center',
            textBaseline: 'middle',
          },
        },
      } as Config,
      caption(`appear: ${effect}, ${easing}, ${duration} ms`),
    ];
    const dsl = {
      characters,
      acts: [
        {
          id: 'act1',
          scenes: [
            {
              id: 'scene1',
              actions: [
                captionIn,
                {
                  characterId: 'box',
                  characterActions: [
                    {
                      action: 'appear',
                      startTime: 300,
                      payload: { animation: { effect, duration, easing, pos: 'left' } },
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
      background: '#f4f5f9',
    });
    const player = new Player(story);
    stage.own(story, player);
    story.init(player);
    stage.play(player, 900);
  };
  const rebuild = (): void => {
    const cur = stage.current();
    if (cur) stage.release(cur.story);
    make();
  };

  select(stage.panel, 'effect', EFFECTS, 'scale', (v) => ((effect = v), rebuild()));
  select(stage.panel, 'easing', EASINGS, 'backOut', (v) => ((easing = v), rebuild()));
  slider(
    stage.panel,
    'duration (ms)',
    { min: 200, max: 3000, step: 100, value: duration },
    (v) => ((duration = v), rebuild()),
  );

  make();
  if (stage.preview) {
    let i = 0;
    stage.every(3200, () => {
      effect = EFFECTS[++i % EFFECTS.length]!;
      rebuild();
    });
  }
  return () => stage.dispose();
};

export default mount;
