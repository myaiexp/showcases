// GIF export: toGIFBlob() records frames and encodes them, with progress and a cancel signal
import type { GIFExportOptions } from 'textmode.export.js';
import type { Mount } from '@/types.ts';
import { createExportStage, drawOrbit, kilobytes, oneAtATime } from '../../shared/export-kit.ts';

const mount: Mount = (el, ctx) => {
  const { stage, t, show } = createExportStage(el, ctx, 'Press Record: the finished GIF plays on the right.');
  const options: GIFExportOptions = { frameCount: stage.preview ? 16 : 40, frameRate: 15, repeat: 0 };
  t.draw(() => drawOrbit(t));

  const job = oneAtATime(stage);
  let cancel: AbortController | null = null;
  const record = async (): Promise<void> => {
    const run = (cancel = new AbortController());
    try {
      const gif = await t.toGIFBlob({
        ...options,
        signal: AbortSignal.any([run.signal, stage.signal]),
        onProgress: ({ state, frameIndex = 0, totalFrames = 0 }) => stage.disposed || stage.say(`${state} ${frameIndex}/${totalFrames}`),
      });
      if (stage.disposed) return;
      show(gif, 'img');
      stage.say(`${options.frameCount} frames at ${options.frameRate} fps, ${kilobytes(gif)}`);
    } catch (err) {
      if (!run.signal.aborted) throw err;
      stage.say('Cancelled.');
    } finally {
      cancel = null;
    }
  };
  stage.after(600, () => job(record));

  stage.button('Record', { onClick: () => job(record) });
  stage.button('Cancel', { onClick: () => cancel?.abort() });
  stage.slider('frameCount', { min: 10, max: 90, step: 10, value: 40, onInput: (v) => (options.frameCount = v) });
  stage.slider('frameRate', { min: 5, max: 30, step: 5, value: 15, onInput: (v) => (options.frameRate = v) });
  stage.button('Save loop.gif', { onClick: () => job(() => t.saveGIF({ ...options, filename: 'loop' })) });
  return stage.dispose;
};

export default mount;
