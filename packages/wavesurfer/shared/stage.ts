// Shared wavesurfer.js stage: panes, generated audio, caption, controls, card drift and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then its own
// `const ws = stage.own(WaveSurfer.create({ container: stage.pane(), url: stage.audio('beat'), … }))`,
// its plugins, events and controls, and `return stage.dispose`.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import { sampleBlob, type SampleName } from './samples.ts';

export { STOPPED } from '@/stage/lifecycle.ts';
export { RATE, SAMPLES, type SampleName } from './samples.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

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

export interface Stage extends Lifecycle {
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
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
  color(label: string, o: Opts<controls.ColorOptions>): controls.Control<string, HTMLInputElement> | null;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'wavesurfer', parent: ctx.signal });

  const avail = el.clientWidth || (preview ? 280 : 760);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 760));
  const px = (n: number): number => (preview ? Math.max(8, Math.round(n / 2)) : n);

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  const root = document.createElement('div');
  root.style.cssText = `position:relative;box-sizing:border-box;width:${width}px;flex:none;overflow:hidden;
    display:flex;flex-direction:column;justify-content:center;gap:${preview ? 4 : 10}px;
    padding:${preview ? '8px 6px 22px' : '16px'};background:#0f1218;color:#e8e6df;
    border-radius:${preview ? 0 : 8}px;${preview ? 'height:200px' : 'min-height:200px'}`;
  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;right:6px;bottom:4px;z-index:40;font:11px/1.3 ui-monospace,monospace;color:#f4f1e8;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 0 3px #000,0 0 3px #000'
    : 'font-size:14px;line-height:1.45;color:var(--fg-1);text-align:center;max-width:760px;min-height:1.45em';
  wrap.append(root);
  if (preview) root.append(caption);
  else wrap.append(caption);

  let panel: HTMLPreElement | null = null;
  if (!preview) {
    panel = document.createElement('pre');
    panel.style.cssText = `margin:0;padding:8px 12px;max-width:${width}px;width:100%;box-sizing:border-box;
      max-height:220px;overflow:auto;font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);
      background:var(--bg-surface);border-radius:6px;white-space:pre-wrap;overflow-wrap:anywhere;display:none`;
    wrap.append(panel);
  }
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:760px';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:760px';
    wrap.append(bar);
  }
  el.append(wrap);

  // Registered first, so it runs last: owned things go after every other cleanup.
  const owned: Ownable[] = [];
  const urls: string[] = [];
  const sampleUrls = new Map<SampleName, string>();
  life.onDispose(() => {
    for (const thing of owned.splice(0).reverse()) {
      try {
        thing.destroy();
      } catch (err) {
        console.error('wavesurfer: cleanup failed', err);
      }
    }
    for (const u of urls.splice(0)) URL.revokeObjectURL(u);
    wrap.remove();
  });
  const signal = life.signal;

  function url(blob: Blob): string {
    const u = URL.createObjectURL(blob);
    if (life.disposed) URL.revokeObjectURL(u);
    else urls.push(u);
    return u;
  }

  function pane(o: PaneOptions = {}): HTMLDivElement {
    const cell = document.createElement('div');
    cell.style.cssText = `position:relative;width:100%;flex:none;${o.height ? `height:${px(o.height)}px;` : ''}`;
    if (o.label) {
      const tag = document.createElement('div');
      tag.textContent = o.label;
      tag.style.cssText = `position:absolute;left:4px;top:2px;z-index:30;pointer-events:none;
        font:${preview ? 9 : 11}px/1.3 ui-monospace,monospace;padding:1px 5px;border-radius:4px;
        color:#f4f1e8;background:rgba(0,0,0,0.55)`;
      cell.append(tag);
    }
    root.insertBefore(cell, caption.parentElement === root ? caption : null);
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
      if (life.disposed) thing.destroy();
      else owned.push(thing);
      // Cards must never make sound, even if an example calls play() in one.
      if (preview && 'setMuted' in thing && typeof thing.setMuted === 'function') thing.setMuted(true);
      return thing;
    },
    drift,
    say(text) {
      caption.textContent = text;
    },
    info(text) {
      if (!panel) return;
      panel.textContent = text;
      panel.style.display = text ? 'block' : 'none';
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
    color: (label, o) => (bar ? controls.color(bar, { ...o, label, signal }) : null),
  };
}
