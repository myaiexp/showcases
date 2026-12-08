// Export Image: exportImage(format, quality, type) turns the waveform canvases into data URLs
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The picture below the waveform is a snapshot: it does not follow playback.' });
  let format = 'image/png';
  let quality = 0.9;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(70),
      waveColor: '#e8a33d',
      progressColor: '#e8a33d',
      barWidth: 2,
      barGap: 1,
      barRadius: 1,
    }),
  );
  const img = document.createElement('img');
  img.alt = 'exported waveform';
  img.style.cssText = `width:100%;height:${stage.px(70)}px;object-fit:fill;background:#fff;border-radius:4px;display:block`;
  stage.pane().append(img);

  // One data URL per canvas: a waveform wider than a canvas comes back in several parts.
  const snap = async (): Promise<void> => {
    if (!ws.getDecodedData()) return;
    const urls = await ws.exportImage(format, quality, 'dataURL');
    if (stage.disposed) return;
    img.src = urls[0]!;
    stage.info(`await ws.exportImage('${format}', ${quality}, 'dataURL')\n${urls.length} image(s), first is ${(urls[0]!.length / 1024).toFixed(1)} KB of text`);
  };
  ws.on('ready', () => void snap());

  stage.select('Format', {
    options: [{ value: 'image/png', label: 'PNG' }, { value: 'image/jpeg', label: 'JPEG' }, { value: 'image/webp', label: 'WebP' }],
    onChange: (f) => ((format = f), void snap()),
  });
  stage.slider('Quality', { min: 0.1, max: 1, step: 0.1, value: quality, onInput: (q) => ((quality = q), void snap()) });
  stage.button('Export', { onClick: () => void snap() });

  stage.drift(ws, { speed: 4 });
  stage.every(1500, () => void snap());
  stage.say('exportImage() snapshot below');
  return stage.dispose;
};

export default mount;
