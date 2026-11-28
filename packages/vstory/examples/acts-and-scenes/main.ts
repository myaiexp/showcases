// Two acts of two scenes: a coloured panel and label per scene, in sequence
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, colour, type Act, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const ids = [
    ['act1', 'scene1'],
    ['act1', 'scene2'],
    ['act2', 'scene1'],
    ['act2', 'scene2'],
  ];
  const characters: Config[] = [];
  const sceneActions: Act[][] = [];
  ids.forEach(([act, scene], i) => {
    const panel = `p${i}`;
    characters.push({
      type: 'Rect',
      id: panel,
      zIndex: 1,
      position: { left: 60 + (i % 2) * 90, top: 40 + Math.floor(i / 2) * 20, width: 420, height: 230 },
      options: {
        graphic: { fill: colour(i), cornerRadius: 18, stroke: false },
        text: {
          text: `${act} · ${scene}`,
          fontSize: 40,
          fontWeight: 'bold',
          fill: '#fff',
          textAlign: 'center',
          textBaseline: 'middle',
        },
      },
    } as Config);
    sceneActions.push([
      {
        characterId: panel,
        characterActions: [
          {
            action: 'appear',
            startTime: 0,
            payload: { animation: { effect: 'move', duration: 600, easing: 'quadOut', pos: 'right' } },
          },
          {
            action: 'disappear',
            startTime: 1100,
            payload: { animation: { effect: 'fade', duration: 400, easing: 'quadOut' } },
          },
        ],
      },
    ]);
  });
  characters.push(caption('acts[] > scenes[] > actions[]'));
  const dsl = {
    characters,
    acts: [
      {
        id: 'act1',
        scenes: [
          { id: 'scene1', actions: [captionIn, ...sceneActions[0]!] },
          { id: 'scene2', actions: sceneActions[1]! },
        ],
      },
      {
        id: 'act2',
        scenes: [
          { id: 'scene1', actions: sceneActions[2]! },
          { id: 'scene2', actions: sceneActions[3]! },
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
  stage.play(player, 600);
  return () => stage.dispose();
};

export default mount;
