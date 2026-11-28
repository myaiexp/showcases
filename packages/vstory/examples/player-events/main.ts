// A live readout of Player state, time and its stateChange and end events
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { buttons } from '../../shared/panel.ts';
import { caption, captionIn, labelRect } from '../../shared/comp-kit.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panel: true, transport: false });

  const dsl: IStoryDSL = {
    characters: [
      labelRect('a', 0, 2, 1, 'one'),
      labelRect('b', 1, 2, 1, 'two'),
      caption('player.on("stateChange" | "end")'),
    ],
    acts: [
      {
        id: 'act1',
        scenes: [
          {
            id: 'scene1',
            actions: [
              captionIn,
              {
                characterId: 'a',
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 200,
                    payload: { animation: { effect: 'scale', duration: 600, easing: 'quadOut' } },
                  },
                  {
                    action: 'disappear',
                    startTime: 1900,
                    payload: { animation: { effect: 'fade', duration: 400, easing: 'quadOut' } },
                  },
                ],
              },
              {
                characterId: 'b',
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 800,
                    payload: { animation: { effect: 'scale', duration: 600, easing: 'quadOut' } },
                  },
                  {
                    action: 'disappear',
                    startTime: 1900,
                    payload: { animation: { effect: 'fade', duration: 400, easing: 'quadOut' } },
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

  const readout = document.createElement('pre');
  readout.className = 'readout';
  stage.dom.parentElement?.append(readout);
  stage.onDispose(() => readout.remove());
  const log: string[] = [];
  const push = (line: string): void => {
    log.unshift(line);
    log.length = Math.min(log.length, ctx.preview ? 3 : 8);
  };
  player.on('stateChange', (e: { state: string; previousState: string }) =>
    push(`stateChange ${e.previousState} -> ${e.state}`),
  );
  player.on('end', (e: { currentTime: number; totalTime: number }) =>
    push(`end at ${Math.round(e.currentTime)} / ${Math.round(e.totalTime)}`),
  );
  const draw = (): void => {
    readout.textContent =
      `state ${player.state}\ntime ${Math.round(player.currentTime)} / ${Math.round(player.totalTime)} ms\n` +
      log.join('\n');
  };
  stage.every(100, draw);

  buttons(stage.panel, [
    ['pause', () => player.pause()],
    ['resume', () => player.resume()],
  ]);
  player.play(1);
  return () => stage.dispose();
};

export default mount;
