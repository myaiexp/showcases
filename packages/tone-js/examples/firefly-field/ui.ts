// The DOM around the canvas: the headphones note, the start hint and the turn / call-all bar
export interface Handlers {
  /** Starts (-1 left, 1 right) or stops (0) a steady turn of the head. */
  hold(dir: -1 | 0 | 1): void;
  /** A keyboard activation of a turn button: one small turn. */
  nudge(dir: -1 | 1): void;
  callAll(): void;
}

export interface Ui {
  dismissHint(): void;
}

const SVG = 'http://www.w3.org/2000/svg';

/** A small outlined headphones glyph. */
function headphones(): SVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('ff-icon');
  const d = 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z';
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', d);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.7');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

const span = (cls: string, text: string): HTMLSpanElement => {
  const s = document.createElement('span');
  s.className = cls;
  s.textContent = text;
  return s;
};

/** Builds the headphones note (cards too) and, in the full view, the hint and the bar. */
export function createUi(root: HTMLElement, preview: boolean, signal: AbortSignal, h: Handlers): Ui {
  const note = document.createElement('div');
  note.className = 'ff-note';
  note.append(headphones(), span('ff-note-short', 'Headphones'), span('ff-note-long', 'Best with headphones: each firefly sings from its own place around you'));
  root.append(note);
  if (preview) return { dismissHint() {} };

  const hint = document.createElement('div');
  hint.className = 'ff-hint';
  const title = document.createElement('p');
  title.className = 'ff-hint-title';
  title.textContent = 'Stand in the meadow';
  const sub = document.createElement('p');
  sub.className = 'ff-hint-sub';
  sub.textContent = 'Touch to listen. Drag to turn your head. Tap a firefly to call it closer.';
  hint.append(title, sub);

  const bar = document.createElement('div');
  bar.className = 'ff-bar';
  const button = (label: string, text: string): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ff-btn';
    b.setAttribute('aria-label', label);
    b.textContent = text;
    return b;
  };
  const opts = { signal };
  const turn = (b: HTMLButtonElement, dir: -1 | 1): void => {
    b.classList.add('ff-turn');
    const stop = (): void => h.hold(0);
    b.addEventListener('pointerdown', () => h.hold(dir), opts);
    for (const t of ['pointerup', 'pointercancel', 'pointerleave'] as const) b.addEventListener(t, stop, opts);
    // A key press on the focused button arrives as a click with no pointer (detail 0).
    b.addEventListener('click', (e) => e.detail === 0 && h.nudge(dir), opts);
  };
  const left = button('Turn head left', '\u25C2 Turn');
  const right = button('Turn head right', 'Turn \u25B8');
  const all = button('Call all fireflies into a chorus on the next bar (key C)', 'Call all');
  all.classList.add('ff-all');
  turn(left, -1);
  turn(right, 1);
  all.addEventListener('click', () => h.callAll(), opts);
  bar.append(left, all, right);
  root.append(hint, bar);
  return { dismissHint: () => hint.classList.add('ff-gone') };
}
