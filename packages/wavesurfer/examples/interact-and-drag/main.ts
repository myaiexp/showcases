// Interact and Drag to Seek: interact switches click-to-seek, dragToSeek lets the pointer scrub the cursor
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createGhost } from '../../shared/ghost.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Turn interact off and clicks do nothing; turn dragToSeek on and you can scrub.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
      dragToSeek: stage.preview,
    }),
  );
  const show = (): void => stage.info(`interact ${ws.options.interact}\ndragToSeek ${JSON.stringify(ws.options.dragToSeek)}`);
  show();

  stage.toggle('interact', { checked: true, onChange: (v) => (ws.toggleInteraction(v), show()) });
  stage.toggle('dragToSeek', { checked: false, onChange: (v) => (ws.setOptions({ dragToSeek: v }), show()) });
  stage.select('Debounce', {
    options: [{ value: 0, label: 'none' }, { value: 200, label: '200 ms (default)' }, { value: 600, label: '600 ms' }],
    value: 200,
    onChange: (ms) => (ws.setOptions({ dragToSeek: { debounceTime: ms } }), show()),
  });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  // A card has no pointer, so a scripted one drags the cursor back and forth.
  if (stage.preview) {
    const ghost = createGhost(stage, ws.getWrapper());
    stage.play(async () => {
      for (;;) {
        while (!ws.getDuration()) await stage.wait(100);
        const r = ws.getWrapper().getBoundingClientRect();
        const y = r.height / 2;
        await ghost.drag([[r.width * 0.12, y], [r.width * 0.5, y + 8], [r.width * 0.85, y]], 1400);
        await stage.wait(500);
        await ghost.drag([[r.width * 0.85, y], [r.width * 0.2, y]], 1000);
        await stage.wait(500);
      }
    });
  }
  stage.say('dragToSeek: scrub the cursor');
  return stage.dispose;
};

export default mount;
