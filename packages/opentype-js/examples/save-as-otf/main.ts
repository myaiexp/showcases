// A crafted font through Font.toArrayBuffer: byte count, the OTTO signature and table directory as hex
import type { Mount } from '@/types.ts';
import { makeSampleFont } from '../../shared/sample-font.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The file starts with a 12-byte header, then one 16-byte record per table: tag, checksum, offset, length.' });
  const g = stage.ctx;
  const font = makeSampleFont();

  // The whole save: a Font becomes the bytes of an OpenType file.
  const buffer = font.toArrayBuffer();
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const numTables = view.getUint16(4);
  const tag = (at: number) => String.fromCharCode(...bytes.slice(at, at + 4));
  const tags = Array.from({ length: numTables }, (_, i) => tag(12 + i * 16));

  const hex = (from: number, to: number) => [...bytes.slice(from, to)].map((b) => b.toString(16).padStart(2, '0')).join(' ');
  let active = -1; // -1: the header, then each table record in turn

  function draw() {
    stage.clear();
    const mono = stage.preview ? 11 : 14;
    g.font = `${mono}px ui-monospace, monospace`;
    g.textBaseline = 'top';
    const left = 14;
    let y = 14;
    g.fillStyle = ACCENT;
    g.font = `bold ${stage.preview ? 20 : 28}px ui-monospace, monospace`;
    g.fillText(`${buffer.byteLength.toLocaleString()} bytes`, left, y);
    y += stage.preview ? 30 : 42;
    g.font = `${mono}px ui-monospace, monospace`;

    g.fillStyle = GUIDE;
    g.fillText(`header   ${tag(0)}  numTables ${numTables}`, left, y);
    y += mono + 6;
    g.fillStyle = active === -1 ? ACCENT : INK;
    g.fillText(hex(0, 12), left, y);
    y += mono + 12;

    const rows = stage.preview ? Math.min(numTables, 5) : numTables;
    const start = stage.preview ? Math.max(0, Math.min(active, numTables - rows)) : 0;
    for (let k = 0; k < rows; k++) {
      const i = start + k;
      const off = view.getUint32(12 + i * 16 + 8);
      const len = view.getUint32(12 + i * 16 + 12);
      g.fillStyle = i === active ? ACCENT : INK;
      g.fillText(`${tags[i]!.padEnd(5)}${hex(12 + i * 16 + 4, 12 + i * 16 + 16)}   ${String(len).padStart(5)} B @ ${off}`, left, y);
      y += mono + 6;
    }
  }

  draw();
  stage.every(stage.preview ? 700 : 100000000, () => {
    active = active + 1 >= numTables ? -1 : active + 1;
    draw();
  });

  // The README's browser recipe, run only when the reader presses the button.
  stage.button('Download out.otf', {
    onClick: () => {
      const href = window.URL.createObjectURL(new Blob([font.toArrayBuffer()], { type: 'font/opentype' }));
      Object.assign(document.createElement('a'), { download: 'out.otf', href }).click();
      stage.after(1000, () => window.URL.revokeObjectURL(href));
    },
  });
  return stage.dispose;
};

export default mount;
