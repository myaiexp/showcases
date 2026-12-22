// Drag Events: dragstart, drag and dragend while dragToSeek is on, with interaction reporting the time under the pointer
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createGhost } from '../../shared/ghost.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press on the waveform and drag. drag fires on each move with a position from 0 to 1.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 2,
      barGap: 1,
      dragToSeek: true,
    }),
  );

  const seen = { dragstart: '–', drag: '–', dragend: '–', interaction: '–' };
  let moves = 0;
  const show = (): void => {
    stage.info(
      `dragstart   ${seen.dragstart}\ndrag        ${seen.drag}  (${moves} moves)\ndragend     ${seen.dragend}\ninteraction ${seen.interaction}`,
    );
    stage.say(`drag(${seen.drag})  interaction(${seen.interaction})`);
  };
  ws.on('dragstart', (x) => {
    seen.dragstart = x.toFixed(3);
    moves = 0;
    show();
  });
  ws.on('drag', (x) => {
    seen.drag = x.toFixed(3);
    moves++;
    show();
  });
  ws.on('dragend', (x) => ((seen.dragend = x.toFixed(3)), show()));
  ws.on('interaction', (t) => ((seen.interaction = `${t.toFixed(2)} s`), show()));
  show();

  const ghost = createGhost(stage, ws.getWrapper());
  if (stage.preview) {
    stage.play(async () => {
      for (;;) {
        while (!ws.getDuration()) await stage.wait(100);
        const r = ws.getWrapper().getBoundingClientRect();
        const y = r.height / 2;
        await ghost.drag([[r.width * 0.1, y], [r.width * 0.9, y]], 1500);
        await stage.wait(500);
        await ghost.drag([[r.width * 0.9, y], [r.width * 0.3, y]], 1200);
        await stage.wait(500);
      }
    });
  }
  return stage.dispose;
};

export default mount;
