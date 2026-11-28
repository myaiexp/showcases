// A story built with addCharacter calls, and the JSON story.toDSL() reports for it
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { colour, type Config } from '../../shared/comp-kit.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const story = new Story(null, {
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

  const bounce = {
    action: 'bounce',
    startTime: 1800,
    payload: { animation: { duration: 800, easing: 'quadOut' } },
  };
  ['a', 'b', 'c'].forEach((id, i) => {
    const character = {
      type: 'Rect',
      id,
      zIndex: i,
      position: { left: 30 + i * 70, top: 60 + i * 50, width: 160, height: 120 },
      options: { graphic: { fill: colour(i), cornerRadius: 10, stroke: false } },
    } as Config;
    story.addCharacter(character, {
      sceneId: 'defaultScene',
      actions: [
        {
          action: 'appear',
          startTime: i * 500,
          payload: { animation: { effect: 'scale', duration: 600, easing: 'quadOut' } },
        },
        ...(i === 1 ? [bounce] : []),
      ] as never,
    });
  });

  const pre = document.createElement('pre');
  pre.className = 'dsl-text';
  pre.textContent = JSON.stringify(story.toDSL(), null, 1);
  stage.dom.parentElement?.append(pre);
  stage.onDispose(() => pre.remove());
  stage.play(player, 1500);
  return () => stage.dispose();
};

export default mount;
