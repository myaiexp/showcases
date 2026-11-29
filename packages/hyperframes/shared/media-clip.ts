// A short video clip recorded in code, for the Media examples that need a <video> element
//
// `recordClip()` draws a clock-and-colour animation on a canvas, records it with
// canvas.captureStream() + MediaRecorder and returns a blob: URL for `files`. Recording runs in real
// time (the clip's length), so examples that use it are full views; their cards play a painted
// stand-in. The picture shows its own time in seconds, so trims, speed changes and loops are readable.
import type { MountContext } from '@/types.ts';
import type { Stage } from './stage.ts';

/** Draws frame `t` (seconds) of the clip. */
export function drawClipFrame(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const hue = (t * 70) % 360;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, `hsl(${hue} 80% 45%)`);
  bg.addColorStop(1, `hsl(${(hue + 80) % 360} 80% 25%)`);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 6; i++) {
    const a = t * 1.4 + i * 1.05;
    ctx.beginPath();
    ctx.arc(w / 2 + Math.cos(a) * w * 0.32, h / 2 + Math.sin(a * 1.3) * h * 0.28, h * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = `800 ${Math.round(h * 0.42)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.toFixed(1), w / 2, h / 2);
  ctx.font = `600 ${Math.round(h * 0.09)}px ui-monospace, monospace`;
  ctx.fillText('source seconds', w / 2, h * 0.84);
}

/** Records `seconds` of the clip as WebM and returns a blob: URL (revoke it when done). */
export async function recordClip(seconds = 4, w = 640, h = 360): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const stream = canvas.captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 1_500_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => chunks.push(e.data);
  const done = new Promise<void>((resolve) => (rec.onstop = () => resolve()));
  rec.start();
  // Frame times come from a counter, not the wall clock: the clip's time never drifts.
  let frame = 0;
  const total = Math.round(seconds * 30);
  await new Promise<void>((resolve) => {
    const id = window.setInterval(() => {
      drawClipFrame(ctx, w, h, frame / 30);
      if (++frame > total) {
        clearInterval(id);
        resolve();
      }
    }, 1000 / 30);
  });
  rec.stop();
  await done;
  for (const t of stream.getTracks()) t.stop();
  return URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
}

/** One still of the clip at time `t`, as a JPEG data: URL: the card stand-in. */
export function clipStill(t: number, w = 640, h = 360): string {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  drawClipFrame(canvas.getContext('2d')!, w, h, t);
  return canvas.toDataURL('image/jpeg', 0.85);
}

export interface PlayClipOptions {
  /** Clip length in seconds (default 4). */
  seconds?: number;
  /** Source time of the card's still (default 1.5). */
  stillAt?: number;
  /** Other files for the composition. */
  files?: Record<string, string>;
}

/**
 * Plays `composition` with `assets/clip.webm` pointing at a freshly recorded clip. A card never
 * records: its `<video>` tags become `<img>` tags with the same attributes and the still as their
 * file, so timing and layout are the same.
 */
export async function playClip(stage: Stage, ctx: MountContext, composition: string, o: PlayClipOptions = {}): Promise<void> {
  const files = o.files ?? {};
  if (ctx.preview) {
    // Style rules written for `video` apply to the stand-in `img` too.
    const cardHtml = composition
      .replace(/<video\b([^>]*)><\/video>/g, '<img$1 />')
      .replace(/<style>([\s\S]*?)<\/style>/, (_m, css: string) => `<style>${css.replace(/\bvideo\b(?=[^{]*\{)/g, 'img')}</style>`);
    await stage.play(cardHtml, { files: { ...files, 'assets/clip.webm': clipStill(o.stillAt ?? 1.5) } });
    return;
  }
  stage.say('recording a clip in code…');
  const url = await recordClip(o.seconds ?? 4);
  stage.onDispose(() => URL.revokeObjectURL(url));
  if (stage.disposed) return;
  await stage.play(composition, { files: { ...files, 'assets/clip.webm': url } });
  stage.say('');
}
