// Move appear from eight positions, at variable speed and at a constant distance
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, colour, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const positions = [
    'top',
    'bottom',
    'left',
    'right',
    'top-left',
    'top-right',
    'bottom-left',
    'bottom-right',
  ];
  const characters: Config[] = [];
  const actions = [captionIn];
  // Two rows: the first at variable speed (the default), the second with isVariableSpeed: false
  [true, false].forEach((variable, row) => {
    positions.slice(0, 4).forEach((pos, col) => {
      const id = `m${row}${col}`;
      const p = variable ? pos : positions[col + 4]!;
      characters.push({
        type: 'Rect',
        id,
        zIndex: 1,
        position: { left: 40 + col * 148, top: 40 + row * 150, width: 130, height: 110 },
        options: {
          graphic: { fill: colour(row * 4 + col), stroke: false, cornerRadius: 10 },
          text: {
            text: p,
            fontSize: 18,
            fontWeight: 'bold',
            fill: '#fff',
            textAlign: 'center',
            textBaseline: 'middle',
          },
        },
      } as Config);
      actions.push({
        characterId: id,
        characterActions: [
          {
            action: 'appear',
            startTime: 300 + col * 250,
            payload: {
              animation: {
                effect: 'move',
                duration: 1100,
                pos: p,
                isVariableSpeed: variable,
                easing: 'cubicOut',
              },
            },
          },
        ],
      });
    });
  });
  const dsl = single(
    [...characters, caption('effect: move, pos and isVariableSpeed (second row: false)')],
    actions,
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
  stage.play(player);
  return () => stage.dispose();
};

export default mount;
