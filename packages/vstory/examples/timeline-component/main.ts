// Timeline character: appear, then state actions move the active point forward and back
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const timeline: Config = {
    type: 'Timeline',
    id: 'timeline',
    zIndex: 1,
    position: { left: 20, top: 120, width: 600, height: 120 },
    options: {
      graphic: {
        times: [
          { label: '1486', desc: '' },
          { label: '1644', desc: '' },
          { label: '1765', desc: '' },
          { label: '1786', desc: '' },
        ],
        labelStyle: { fontSize: 18, fontWeight: 'bold', fill: '#475569' },
        symbolStyle: { fill: '#94a3b8' },
        lineStyle: { stroke: '#cbd5e1', lineWidth: 4 },
        activeSymbolStyle: { size: 22, fill: '#2563eb' },
        activeLineStyle: { stroke: '#2563eb', lineWidth: 4 },
        activeLabelStyle: { fontSize: 26, fontWeight: 'bold', fill: '#2563eb' },
      },
    },
  } as Config;

  const dsl = single(
    [timeline, caption('state: forward, forward, forward, backward')],
    [
      captionIn,
      {
        characterId: 'timeline',
        characterActions: [
          {
            action: 'appear',
            startTime: 200,
            payload: { animation: { effect: 'default', duration: 1000, easing: 'linear' } },
          },
          {
            action: 'state',
            startTime: 1400,
            payload: { animation: { duration: 800, effect: 'forward', easing: 'linear' } },
          },
          {
            action: 'state',
            startTime: 2300,
            payload: { animation: { duration: 800, effect: 'forward', easing: 'linear' } },
          },
          {
            action: 'state',
            startTime: 3200,
            payload: { animation: { duration: 800, effect: 'forward', easing: 'linear' } },
          },
          {
            action: 'state',
            startTime: 4400,
            payload: { animation: { duration: 800, effect: 'backward', easing: 'linear' } },
          },
        ],
      },
    ],
  );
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
  stage.play(player, 1200);
  return () => stage.dispose();
};

export default mount;
