// Video export: toVideoBlob() encodes frames with WebCodecs, as WebM or MP4
import type { VideoExportOptions } from 'textmode.export.js';
import type { Mount } from '@/types.ts';
import { createExportStage, drawOrbit, kilobytes, oneAtATime } from '../../shared/export-kit.ts';

const mount: Mount = (el, ctx) => {
  const { stage, t, show } = createExportStage(el, ctx, 'Press Record: the finished clip plays on the right.');
  const options: VideoExportOptions = { format: 'webm', frameCount: stage.preview ? 24 : 90, frameRate: 30, quality: 'medium' };
  t.draw(() => drawOrbit(t));

  const job = oneAtATime(stage);
  const record = async (): Promise<void> => {
    let codec = '';
    try {
      const clip = await t.toVideoBlob({
        ...options,
        signal: stage.signal,
        onProgress: (p) => {
          codec = p.codec ?? codec;
          if (!stage.disposed) stage.say(`${p.phase ?? 'working'} ${p.frame ?? 0}/${p.totalFrames ?? options.frameCount}`);
        },
      });
      if (stage.disposed) return;
      show(clip, 'video');
      stage.say(`${options.format} ${codec}, ${options.frameCount} frames, ${kilobytes(clip)}`);
    } catch (err) {
      // MP4 needs an H.264 encoder, which not every browser has.
      throw new Error(`Could not record ${options.format}: ${err instanceof Error ? err.message : String(err)}`);
    }
  };
  stage.after(600, () => job(record));

  stage.button('Record', { onClick: () => job(record) });
  stage.select<'webm' | 'mp4'>('format', {
    options: [
      { value: 'webm', label: 'WebM' },
      { value: 'mp4', label: 'MP4' },
    ],
    onChange: (v) => (options.format = v),
  });
  stage.select<'low' | 'medium' | 'high'>('quality', {
    options: (['low', 'medium', 'high'] as const).map((q) => ({ value: q, label: q })),
    value: 'medium',
    onChange: (v) => (options.quality = v),
  });
  stage.button('Save clip', { onClick: () => job(() => t.saveVideo({ ...options, filename: 'clip' })) });
  return stage.dispose;
};

export default mount;
