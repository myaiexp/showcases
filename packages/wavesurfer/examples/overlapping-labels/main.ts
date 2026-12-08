// Overlapping Labels: avoidOverlapping moves a label down when an earlier region's label is in the way
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const LABELS = ['Introduction', 'Verse one', 'Pre-chorus', 'Big chorus', 'Bridge'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The regions overlap, so their labels collide unless avoidOverlapping stacks them.' });
  const regions = RegionsPlugin.create();
  const made: Region[] = [];
  let avoid = true;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(150),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [regions],
    }),
  );

  ws.on('decode', () => {
    LABELS.forEach((content, i) => {
      made.push(
        regions.addRegion({
          start: i * 1.4,
          end: i * 1.4 + 2.6,
          content,
          color: `hsla(${i * 60 + 190}, 70%, 55%, 0.25)`,
          avoidOverlapping: avoid,
          drag: false,
          resize: false,
        }),
      );
    });
  });

  // Changing the option on a live region lays the labels out again straight away.
  const setAvoid = (on: boolean): void => {
    avoid = on;
    for (const r of made) r.setOptions({ avoidOverlapping: on });
    stage.say(on ? 'avoidOverlapping: true, the labels stack' : 'avoidOverlapping: false, the labels collide');
  };
  stage.toggle('avoidOverlapping', { checked: true, onChange: setAvoid });
  stage.say('avoidOverlapping: true, the labels stack');

  if (stage.preview) stage.every(2600, (i) => setAvoid(i % 2 === 1));
  stage.drift(ws, { speed: 0.8 });
  return stage.dispose;
};

export default mount;
