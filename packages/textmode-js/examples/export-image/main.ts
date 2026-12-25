// Image export: toImageBlob() captures the presented canvas as PNG, JPG or WebP
import type { ImageExportOptions } from 'textmode.export.js';
import type { Mount } from '@/types.ts';
import { createExportStage, drawOrbit, kilobytes } from '../../shared/export-kit.ts';

const mount: Mount = (el, ctx) => {
  const { stage, t, show } = createExportStage(el, ctx, 'Press Capture: the still appears on the right.');
  const options: ImageExportOptions = { format: 'png', scale: 1 };
  t.draw(() => drawOrbit(t));

  let busy = false;
  const capture = async (): Promise<void> => {
    if (busy || !t.grid || t.frameCount === 0) return;
    busy = true;
    try {
      const blob = await t.toImageBlob(options);
      if (stage.disposed) return;
      const img = show(blob, 'img') as HTMLImageElement;
      await img.decode();
      if (!stage.disposed) stage.say(`${options.format}, ${img.naturalWidth} x ${img.naturalHeight}, ${kilobytes(blob)}`);
    } finally {
      busy = false;
    }
  };
  const run = (): void => void capture().catch((err: unknown) => stage.disposed || stage.say(String(err)));
  stage.after(500, run);
  if (stage.preview) {
    const formats = ['png', 'jpg', 'webp'] as const;
    stage.every(1500, (i) => {
      options.format = formats[i % formats.length];
      run();
    });
  }

  stage.button('Capture', { onClick: run });
  stage.select<'png' | 'jpg' | 'webp'>('format', {
    options: (['png', 'jpg', 'webp'] as const).map((f) => ({ value: f, label: f })),
    onChange: (v) => {
      options.format = v;
      run();
    },
  });
  stage.slider('scale', {
    min: 0.5,
    max: 3,
    step: 0.5,
    value: 1,
    onInput: (v) => {
      options.scale = v;
      run();
    },
  });
  stage.button('Save still', { onClick: () => void t.saveCanvas({ ...options, filename: 'still' }) });
  stage.button('Copy to clipboard', {
    onClick: () =>
      void t.copyCanvas(options).then(
        () => stage.say('Copied.'),
        (err: unknown) => stage.say(`Not copied: ${String(err)}`),
      ),
  });
  return stage.dispose;
};

export default mount;
