// What an example tells the reader: a log of lines, or a live status, in the readout and caption
import { q } from './dom.ts';
import type { Stage } from './frame.ts';

/**
 * Many examples tell the reader what happened (a lifecycle handler ran, an event
 * arrived, a getter returned). `createLog` sends each line to the three places a reader
 * might look: the readout under the full view, the one-line caption (which cards show
 * too), and, when given, a `text` board inside the scene itself.
 */
export interface Log {
  /** Appends a line (newest last); older lines scroll away. */
  (msg: string): void;
  /** Replaces everything shown with `text` (for live snapshots rather than a history). */
  show(text: string): void;
  clear(): void;
  readonly lines: readonly string[];
}

/**
 * Shows a live value: `text` in the readout (full view only) and `caption` over the view.
 * Pass a one-line `caption` when `text` runs to several lines.
 */
export function showStatus(stage: Stage, text: string, caption = text): void {
  stage.caption(caption);
  const out = stage.readout();
  if (out) out.textContent = text;
}

/** Markup for a dark board that shows text: `createLog` fills the one its `board` selector names. */
export function board(id: string, position = '0 1.6 -3', width = 4.4, height = 2.2, wrapCount = 46): string {
  return `<a-entity id="${id}" position="${position}" geometry="primitive: plane; width: ${width}; height: ${height}"
      material="color: #1d2d3d; shader: flat; opacity: 0.92"
      text="value: ; color: #bfe3ff; font: monoid; width: ${width - 0.4}; wrapCount: ${wrapCount}; align: left; anchor: center; baseline: center"></a-entity>`;
}

/** `board` is the selector of a text board in the scene (`'#board'`); a selector that matches nothing throws. */
export function createLog(stage: Stage, opts: { max?: number; board?: string; caption?: boolean } = {}): Log {
  const { max = 8, caption = true } = opts;
  const lines: string[] = [];
  const out = stage.readout();
  const boardEl = opts.board === undefined ? null : q(stage, opts.board);
  const paint = (): void => {
    const text = lines.join('\n');
    if (out) out.textContent = text;
    boardEl?.setAttribute('text', 'value', text);
    if (caption) stage.caption(lines[lines.length - 1] ?? '');
  };
  const log = ((msg: string): void => {
    lines.push(msg);
    if (lines.length > max) lines.splice(0, lines.length - max);
    paint();
    // The readout has a height limit: keep the newest line in view when the lines wrap past it.
    if (out) out.scrollTop = out.scrollHeight;
  }) as Log & { lines: string[] };
  log.show = (text) => {
    lines.splice(0, lines.length, ...text.split('\n'));
    paint();
  };
  log.clear = () => {
    lines.length = 0;
    paint();
  };
  Object.defineProperty(log, 'lines', { get: () => lines });
  return log;
}
