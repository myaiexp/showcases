// Bar Alignment: barAlign 'top' and 'bottom' against the default centred bars, on the same clip
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The same bars three ways. barAlign alone is enough to switch the drawing to bars.' });
  const src = stage.audio('beat');
  const rows: { label: string; align?: 'top' | 'bottom' }[] = [
    { label: 'centred (default)' },
    { label: "barAlign: 'bottom'", align: 'bottom' },
    { label: "barAlign: 'top'", align: 'top' },
  ];

  const all = rows.map((r) =>
    stage.own(
      WaveSurfer.create({
        container: stage.pane({ label: r.label }),
        url: src,
        height: stage.px(66),
        waveColor: '#8aa0c8',
        progressColor: '#e07a5f',
        barWidth: 3,
        barGap: 2,
        barRadius: 2,
        barAlign: r.align,
      }),
    ),
  );

  stage.button('Play / pause', { onClick: () => all.forEach((w) => void w.playPause()) });
  all.forEach((w) => stage.drift(w, { speed: 1.5 }));
  stage.say('barAlign: centre, bottom, top');
  return stage.dispose;
};

export default mount;
