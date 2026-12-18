// Overlay controls for the full view: new island, clear routes, export SVG, and a one-line hint
import type { Stage } from '../../shared/stage.ts';

export interface Ui {
  /** Height the bar takes at the top of the canvas, in CSS px. */
  height(): number;
}

interface Handlers {
  island(): void;
  clear(): void;
  save(): void;
}

function button(text: string, label: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'ia-btn';
  b.textContent = text;
  b.setAttribute('aria-label', label);
  return b;
}

export function createUi(stage: Stage, on: Handlers): Ui {
  const bar = document.createElement('div');
  bar.className = 'ia-bar';
  const add = (text: string, label: string, fn: () => void): void => {
    const b = button(text, label);
    b.addEventListener('click', () => stage.run(fn));
    bar.append(b);
  };
  add('New island', 'Survey a new island', on.island);
  add('Clear routes', 'Remove the plotted routes', on.clear);
  add('Export SVG', 'Download the chart as an SVG file', on.save);
  const hint = document.createElement('span');
  hint.className = 'ia-hint';
  hint.textContent = 'Drag across the chart to plot a route.';
  bar.append(hint);
  stage.frame.append(bar);
  return { height: () => bar.offsetHeight + 14 };
}

/** Hands `svg` to the browser as a download; the object URL is revoked shortly after. */
export function download(stage: Stage, svg: string, name: string): void {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  stage.after(2000, () => URL.revokeObjectURL(url));
  stage.onDispose(() => URL.revokeObjectURL(url));
}
