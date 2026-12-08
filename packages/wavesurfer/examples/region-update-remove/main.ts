// Update and Remove Regions: setOptions, setContent and remove change a region after it exists
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS = ['rgba(66, 165, 245, 0.35)', 'rgba(255, 167, 38, 0.35)', 'rgba(120, 220, 160, 0.35)', 'rgba(244, 114, 182, 0.35)'];
const WORDS = ['verse', 'hook', 'bridge', 'solo'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The buttons change the region in place: no region is created again.' });
  const regions = RegionsPlugin.create();
  let region: Region | null = null;
  let step = 0;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(130),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [regions],
    }),
  );

  const create = (): void => {
    region = regions.addRegion({ start: 1, end: 3, content: WORDS[0], color: COLORS[0] });
  };
  ws.on('decode', create);

  const recolor = (): void => region?.setOptions({ color: COLORS[++step % COLORS.length] });
  const relabel = (): void => region?.setContent(WORDS[step % WORDS.length]);
  const move = (): void => {
    const start = (step * 1.5) % 5;
    region?.setOptions({ start, end: start + 2 });
  };
  const lock = (): void => region?.setOptions({ drag: !region.drag, resize: !region.drag });
  const remove = (): void => {
    region?.remove();
    region = null;
  };

  regions.on('region-removed', () => stage.say('region-removed'));
  regions.on('region-content-changed', (r) => stage.say(`setContent: ${r.content?.textContent}`));
  stage.button('setOptions: colour', { onClick: recolor });
  stage.button('setOptions: move', { onClick: () => (step++, move()) });
  stage.button('setOptions: lock / unlock', { onClick: lock });
  stage.button('setContent', { onClick: () => (step++, relabel()) });
  stage.button('remove()', { onClick: remove });
  stage.button('Add again', { onClick: () => !region && create() });

  if (stage.preview) {
    stage.every(1300, (i) => {
      step = i + 1;
      if (!region) return create();
      [recolor, relabel, move, move, remove][i % 5]!();
    });
  }
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
