// Shared wavesurfer.js stage: panes, generated audio, caption, controls, card drift and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then its own
// `const ws = stage.own(WaveSurfer.create({ container: stage.pane(), url: stage.audio('beat'), … }))`,
// its plugins, events and controls, and `return stage.dispose`.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { paneTag } from '@/stage/pane.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import { sampleBlob, type SampleName } from './samples.ts';

export { STOPPED } from '@/stage/lifecycle.ts';
export { RATE, SAMPLES, type SampleName } from './samples.ts';

export interface StageOptions {
  /** Full-view scene width cap in CSS px (default 760). */
  width?: number;
  /** One line under the scene in the full view, such as "Drag across the waveform". */
  hint?: string;
}

export interface PaneOptions {
  /** A small tag in the pane's top-left corner. */
  label?: string;
  /** A fixed pane height in full-view px (scaled by `px` in a card). Default: as tall as its content. */
  height?: number;
}

/** Anything the stage can free: a WaveSurfer, a plugin, or a helper with `destroy`. */
export type Ownable = { destroy(): unknown };

/** What `drift` needs from a WaveSurfer. */
interface Seekable {
  getDuration(): number;
  setTime(t: number): void;
}

export interface DriftOptions {
  /** Playback-speed multiple of the fake progress (default 1). */
  speed?: number;
  /** Loop between these times in seconds (default the whole clip). */
  from?: number;
  to?: number;
}

export interface Stage extends Lifecycle, BoundControls {
  /** The scene box: panes stack in it. Other DOM may go here directly. */
  root: HTMLDivElement;
  /** Scene width in CSS px: about 270 in a card. */
  width: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** A full-view pixel size, halved in a card: `height: stage.px(128)`. */
  px(n: number): number;
  /** A new full-width container in the scene: pass it as `container` to WaveSurfer.create. */
  pane(o?: PaneOptions): HTMLDivElement;
  /** A blob: URL of a generated sample clip (the same one on every call), revoked on cleanup. */
  audio(name: SampleName): string;
  /** A blob: URL for any Blob, revoked on cleanup. */
  url(blob: Blob): string;
  /** Frees `thing` on cleanup (after every onDispose callback) and returns it. In a card it also mutes it. */
  own<T extends Ownable>(thing: T): T;
  /**
   * In a card, moves the cursor through the clip in a loop with `setTime` once it is ready, so
   * the card shows progress without playing sound. Does nothing in the full view. Returns a stop.
   */
  drift(ws: Seekable, o?: DriftOptions): () => void;
  /** Sets the plain-English line under the scene (a small overlay line in cards). */
  say(text: string): void;
  /** Sets the monospaced readout under the scene in the full view (cards have none). */
  info(text: string): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'wavesurfer', parent: ctx.signal });

  const px = (n: number): number => (preview ? Math.max(8, Math.round(n / 2)) : n);

  const { root, width } = createScene(el, { preview, width: opts.width ?? 760 });
  root.style.cssText += `;display:flex;flex-direction:column;justify-content:center;gap:${preview ? 4 : 10}px;
    padding:${preview ? '8px 6px 22px' : '16px'};background:#0f1218;color:#e8e6df`;
  if (!preview) root.style.minHeight = '200px';
  const { box, bar, caption, say, info } = createChrome(el, root, {
    preview,
    caption: 'prose',
    oneLine: true,
    panel: width,
    hint: opts.hint,
  });

  const urls: string[] = [];
  const sampleUrls = new Map<SampleName, string>();
  const owned = createOwnership<Ownable>(
    life,
    (thing) => thing.destroy(),
    () => {
      for (const u of urls.splice(0)) URL.revokeObjectURL(u);
      box.remove();
    },
  );

  function url(blob: Blob): string {
    const u = URL.createObjectURL(blob);
    if (life.disposed) URL.revokeObjectURL(u);
    else urls.push(u);
    return u;
  }

  function pane(o: PaneOptions = {}): HTMLDivElement {
    const cell = document.createElement('div');
    cell.style.cssText = `position:relative;width:100%;flex:none;${o.height ? `height:${px(o.height)}px;` : ''}`;
    if (o.label) cell.append(paneTag(o.label, preview));
    root.insertBefore(cell, caption?.parentElement === root ? caption : null);
    return cell;
  }

  function drift(ws: Seekable, o: DriftOptions = {}): () => void {
    if (!preview) return () => {};
    const speed = o.speed ?? 1;
    let t = o.from ?? 0;
    return life.frame((_now, dt) => {
      const dur = ws.getDuration();
      if (!dur) return;
      const from = o.from ?? 0;
      const to = Math.min(o.to ?? dur, dur);
      t += dt * speed;
      if (t >= to || t < from) t = from;
      ws.setTime(t);
    });
  }

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    ...boundControls(bar, life.signal),
    root,
    width,
    bar,
    preview,
    px,
    pane,
    audio(name) {
      // One URL per sample per stage, so a card that reloads clips in a loop does not pile them up.
      let u = sampleUrls.get(name);
      if (!u) sampleUrls.set(name, (u = url(sampleBlob(name))));
      return u;
    },
    url,
    own(thing) {
      owned.own(thing);
      // Cards must never make sound, even if an example calls play() in one.
      if (preview && 'setMuted' in thing && typeof thing.setMuted === 'function') thing.setMuted(true);
      return thing;
    },
    drift,
    say,
    info,
  };
}
