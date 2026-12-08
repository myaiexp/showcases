// Beat Grid Regions: regions built from data, one for every half second of a drum loop
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// 120 bpm: a beat every 0.5 s, kick on the odd beats and snare on the even ones.
const BEATS = Array.from({ length: 16 }, (_, i) => ({ start: i * 0.5, end: (i + 1) * 0.5, name: i % 2 === 0 ? 'K' : 'S', bar: Math.floor(i / 4) }));
const IDLE = ['rgba(66, 165, 245, 0.22)', 'rgba(255, 167, 38, 0.22)'];
const LIT = ['rgba(66, 165, 245, 0.7)', 'rgba(255, 167, 38, 0.7)'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a beat to play it. The one under the playhead lights up.' });
  const regions = RegionsPlugin.create();
  const made: Region[] = [];
  let lit: number | null = null;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(130),
      waveColor: '#7a8fb8',
      progressColor: 'rgba(242, 193, 78, 0.55)',
      cursorColor: '#fff3c4',
      barWidth: 2,
      barGap: 1,
      plugins: [regions],
    }),
  );

  ws.on('decode', () => {
    for (const [i, b] of BEATS.entries()) {
      made.push(regions.addRegion({ ...b, content: b.name, color: IDLE[i % 2], drag: false, resize: false, avoidOverlapping: false }));
    }
  });

  regions.on('region-in', (r) => {
    const i = made.indexOf(r);
    if (lit !== null) made[lit]?.setOptions({ color: IDLE[lit % 2] });
    lit = i;
    r.setOptions({ color: LIT[i % 2] });
    stage.say(`beat ${i + 1} of ${made.length}: ${BEATS[i]?.name === 'K' ? 'kick' : 'snare'}`);
  });
  regions.on('region-clicked', (r, e) => {
    e.stopPropagation();
    r.play(true);
  });

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws, { speed: 1.5 });
  return stage.dispose;
};

export default mount;
