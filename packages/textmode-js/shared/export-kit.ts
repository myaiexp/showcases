// Export examples: a sketch in one half of the pane, what textmode.export.js makes of it in the other
import { textmode, type Textmodifier } from 'textmode.js';
import { ExportPlugin } from 'textmode.export.js';
import type { MountContext } from '@/types.ts';
import { createStage, type Stage } from './stage.ts';

export interface ExportStage {
  stage: Stage;
  t: Textmodifier;
  /** The right half: put the exported result here. */
  pane: HTMLDivElement;
  /** Shows a blob in the pane as an <img> or a looping muted <video>, freeing the one before. */
  show(blob: Blob, kind: 'img' | 'video'): HTMLImageElement | HTMLVideoElement;
}

/**
 * The plugin adds its own export panel to document.body, over the page and outside the stage, so
 * it is hidden here: these examples call the methods themselves. The panel goes with t.destroy().
 */
export function createExportStage(el: HTMLElement, ctx: MountContext, hint: string, fontSource?: string): ExportStage {
  const stage = createStage(el, ctx, { hint, height: 360 });
  const width = Math.floor(stage.size.width / 2);
  const t = stage.own(
    textmode.create({ ...stage.size, width, fontSize: stage.fontSize(stage.preview ? 10 : 16), ...(fontSource ? { fontSource } : {}), plugins: [ExportPlugin] }),
  );
  t.exportOverlay.hide();

  const pane = document.createElement('div');
  pane.style.cssText = `position:absolute;inset:0 0 0 ${width}px;overflow:hidden;display:grid;place-items:center;
    background:#12141c;border-left:1px solid #2c3040;color:#c8d0e0;font:${stage.preview ? 7 : 12}px/1.25 ui-monospace,monospace;`;
  stage.root.append(pane);

  let url = '';
  stage.onDispose(() => URL.revokeObjectURL(url));
  return {
    stage,
    t,
    pane,
    show(blob, kind) {
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      const view = document.createElement(kind);
      if (view instanceof HTMLVideoElement) Object.assign(view, { muted: true, loop: true, autoplay: true, playsInline: true });
      view.src = url;
      view.style.cssText = 'display:block;max-width:100%;max-height:100%;';
      pane.replaceChildren(view);
      return view;
    },
  };
}

/** The sketch every export example draws. It moves by frameCount alone, so a captured sequence comes out the same each time. */
export function drawOrbit(t: Textmodifier, [field, large, small] = ['.', '@', 'o'] as [string, string, string]): void {
  const { cols, rows } = t.grid!;
  const a = t.frameCount * 0.04;
  t.background('#10131f');
  t.char(field);
  t.charColor('#39405c');
  t.rect(cols - 2, rows - 2);
  const r = Math.min(cols, rows * 1.4) * 0.32;
  for (let i = 0; i < 10; i++) {
    const turn = a + (i / 10) * Math.PI * 2;
    t.push();
    t.translate(Math.round(Math.cos(turn) * r), Math.round(Math.sin(turn * 2) * rows * 0.3));
    t.char(i % 2 ? small : large);
    t.charColor(i % 2 ? '#8ee6c9' : '#ffb454');
    t.rect(i % 2 ? 1 : 3, i % 2 ? 1 : 2);
    t.pop();
  }
}

export const kilobytes = (blob: Blob): string => `${(blob.size / 1024).toFixed(1)} kB`;

/**
 * Captures step the sketch themselves, so two cannot run at once: a job asked for during another
 * is refused, and a job that fails says why under the pane.
 */
export function oneAtATime(stage: Stage): (job: () => Promise<void>) => void {
  let busy = false;
  return (job) => {
    if (busy) return stage.say('Still working on the last one.');
    busy = true;
    void job()
      .catch((err: unknown) => {
        if (!stage.disposed) stage.say(err instanceof Error ? err.message : String(err));
      })
      .finally(() => (busy = false));
  };
}
