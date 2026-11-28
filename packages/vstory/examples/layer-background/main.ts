// background paints the canvas, layerBackground the clipped layer of characters
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import type { Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const characters: Config[] = [
    {
      type: 'Rect',
      id: 'slider',
      zIndex: 1,
      position: { left: -120, top: 90, width: 240, height: 100 },
      options: {
        graphic: { fill: '#6366f1', cornerRadius: 12, stroke: false },
        text: {
          text: 'clipped by the layer',
          fontSize: 20,
          fontWeight: 'bold',
          fill: '#fff',
          textAlign: 'center',
          textBaseline: 'middle',
        },
      },
    } as Config,
  ];
  const dsl = {
    characters: characters,
    acts: [
      {
        id: 'act1',
        scenes: [
          {
            id: 'scene1',
            actions: [
              {
                characterId: 'slider',
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 100,
                    payload: { animation: { effect: 'fade', duration: 300, easing: 'quadOut' } },
                  },
                  {
                    action: 'moveTo',
                    startTime: 400,
                    payload: {
                      animation: { duration: 1800, easing: 'cubicInOut' },
                      destination: { x: 440, y: 90 },
                    },
                  },
                  {
                    action: 'moveTo',
                    startTime: 2400,
                    payload: {
                      animation: { duration: 1800, easing: 'cubicInOut' },
                      destination: { x: -120, y: 90 },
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
  // layerViewBox is in canvas pixels, so multiply by the scale Story will pick to fit the box
  const s = Math.min(stage.dom.clientWidth / 640, stage.dom.clientHeight / 400);
  const story = new Story(dsl, {
    dom: stage.dom,
    width: 640,
    height: 400,
    scaleX: 'auto',
    scaleY: 'auto',
    background: '#1e293b',
    layerBackground: '#fef3c7',
    layerViewBox: { x1: 100 * s, y1: 60 * s, x2: 540 * s, y2: 340 * s },
    layerClip: true,
  } as never);
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player, 500);
  return () => stage.dispose();
};

export default mount;
