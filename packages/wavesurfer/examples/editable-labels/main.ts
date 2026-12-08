// Editable Region Labels: contentEditable makes a region's label a text field you can type in
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const NAMES = ['kick', 'snare', 'hats', 'fill'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a label and type. The plugin reports the new text with region-content-changed.' });
  const regions = RegionsPlugin.create();
  const made: Region[] = [];

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(130),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 2,
      barGap: 1,
      plugins: [regions],
    }),
  );

  ws.on('decode', () => {
    NAMES.forEach((name, i) => {
      made.push(
        regions.addRegion({
          start: i * 2 + 0.1,
          end: i * 2 + 1.9,
          content: name,
          color: `hsla(${i * 80 + 200}, 70%, 55%, 0.3)`,
          contentEditable: true, // the label can be edited in place
        }),
      );
    });
  });

  regions.on('region-content-changed', (r) => {
    stage.say(`label is now "${r.getContent()}"`);
    stage.info(made.map((m) => `${m.start.toFixed(1)}s  ${m.getContent()}`).join('\n'));
  });
  stage.say('Click a label to rename the region.');

  // A card cannot type, so setContent stands in for the keyboard.
  if (stage.preview) {
    const words = ['intro', 'verse', 'hook', 'drop', 'outro'];
    stage.every(1400, (i) => made[i % made.length]?.setContent(words[i % words.length]));
  }
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
