// importImageBlobs stores an image as a data-URL asset record inside the document
import { createQuickdraw, type AssetRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createStage } from '../../shared/stage.ts';

// A picture painted in code, so no file or network is involved: a gradient sky, a sun, hills.
function paint(hue: number, label: string): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 200;
  const g = canvas.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, 200);
  sky.addColorStop(0, `hsl(${hue} 70% 62%)`);
  sky.addColorStop(1, `hsl(${hue + 40} 80% 82%)`);
  g.fillStyle = sky;
  g.fillRect(0, 0, 320, 200);
  g.fillStyle = `hsl(${hue + 180} 90% 70%)`;
  g.beginPath();
  g.arc(230, 62, 30, 0, Math.PI * 2);
  g.fill();
  for (const [i, shade] of [30, 22].entries()) {
    g.fillStyle = `hsl(${hue + 120} 45% ${shade}%)`;
    g.beginPath();
    g.moveTo(0, 200);
    for (let x = 0; x <= 320; x += 16) g.lineTo(x, 150 + i * 22 + Math.sin(x / 40 + hue + i * 2) * 20);
    g.lineTo(320, 200);
    g.fill();
  }
  g.fillStyle = '#fff';
  g.font = 'bold 22px sans-serif';
  g.fillText(label, 14, 34);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'));
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Add a painted picture, or drop or paste an image file of your own: each one becomes an asset record in the snapshot.' });
  const board = stage.own(
    createQuickdraw({ container: stage.pane(), theme: 'dark', grid: 'dots', hideUi: stage.preview, watermark: !stage.preview }),
  );
  const { editor } = board;
  const { store } = editor;
  const view = { x: 0, y: 0, w: 700, h: 380 };
  editor.setCamera(cameraFor(editor, view));

  const report = (note = '') => {
    const assets = store.all().filter((r): r is AssetRecord => r.typeName === 'asset');
    const bytes = JSON.stringify(store.getSnapshot()).length;
    stage.say(`${assets.length} asset${assets.length === 1 ? '' : 's'} · snapshot ${(bytes / 1024).toFixed(1)} KB${note}`);
    stage.info(
      `snapshot size  ${bytes.toLocaleString()} bytes\n` +
        (assets.map((a) => `${a.id}\n  ${a.w}×${a.h}, src ${a.src.slice(0, 40)}… (${a.src.length.toLocaleString()} chars)`).join('\n') || 'no assets yet'),
    );
  };
  stage.onDispose(store.listen(() => report()));

  let n = 0;
  const add = async (at: { x: number; y: number }) => {
    const blob = await paint((n * 70) % 360, `picture ${n + 1}`);
    n++;
    await editor.importImageBlobs([blob], at); // writes the asset record and an image shape
    if (!stage.disposed) report();
  };
  stage.button('Add a picture', { onClick: () => void add({ x: 120 + (n % 4) * 150, y: 150 + (n % 3) * 30 }) });

  if (stage.preview) {
    stage.play(async () => {
      for (;;) {
        editor.clearBoard();
        n = 0;
        for (const x of [70, 250, 430]) {
          await add({ x: x + 100, y: 160 + (n % 2) * 70 });
          await stage.wait(1200);
        }
        await stage.wait(2000);
      }
    });
  } else void add({ x: 350, y: 190 }); // the full view starts with one picture
  report();
  return stage.dispose;
};

export default mount;
