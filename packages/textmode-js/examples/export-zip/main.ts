// ZIP export: toZipBlob() captures a frame sequence as one archive of PNG, SVG or text files
import type { Mount } from '@/types.ts';
import { createExportStage, drawOrbit, kilobytes, oneAtATime } from '../../shared/export-kit.ts';

type Format = 'png' | 'svg' | 'txt';
const FORMATS: Format[] = ['png', 'svg', 'txt'];

const mount: Mount = (el, ctx) => {
  const { stage, t, pane } = createExportStage(el, ctx, 'Right: frames landing in the archive.');
  let format: Format = 'png';
  const frameCount = stage.preview ? 24 : 48;
  const capture = { frameCount, frameRate: 24 };
  t.draw(() => drawOrbit(t));

  // One square per frame, filled as it is captured.
  const sheet = document.createElement('div');
  sheet.style.cssText = `display:grid;grid-template-columns:repeat(${stage.preview ? 6 : 8},1fr);gap:4px;width:80%;`;
  const cells = Array.from({ length: frameCount }, () => {
    const cell = document.createElement('div');
    cell.style.cssText = 'aspect-ratio:1;border:1px solid #39405c;border-radius:2px;';
    sheet.append(cell);
    return cell;
  });
  pane.append(sheet);

  const job = oneAtATime(stage);
  const archive = async (): Promise<void> => {
    const run = format;
    const zip = await t.toZipBlob({
      ...capture,
      format: run,
      signal: stage.signal,
      onProgress: ({ frameIndex }) => cells.forEach((c, i) => (c.style.background = i < frameIndex ? '#8ee6c9' : 'none')),
    });
    if (!stage.disposed) stage.say(`${frameCount} ${run} frames, ${kilobytes(zip)}`);
  };
  stage.after(600, () => job(archive));
  if (stage.preview) {
    stage.every(4000, (i) => {
      format = FORMATS[(i + 1) % FORMATS.length]!;
      job(archive);
    });
  }

  stage.button('Capture', { onClick: () => job(archive) });
  stage.select('format', { options: FORMATS.map((f) => ({ value: f, label: f })), onChange: (v) => (format = v) });
  stage.button('Save frames.zip', { onClick: () => job(() => t.saveZip({ ...capture, format, filename: 'frames' })) });
  return stage.dispose;
};

export default mount;
