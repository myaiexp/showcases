// Control-bar inputs shared by the examples: buttons, selects, a log, a timer
import * as ui from '@/ui/controls.ts';

/** A row for an example's controls, placed above the viewer. Not used in previews. */
export function controlBar(el: HTMLElement): HTMLDivElement {
  const bar = document.createElement('div');
  Object.assign(bar.style, {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    alignItems: 'center',
    width: '100%',
    padding: '8px 0',
    fontSize: '13px',
  });
  el.append(bar);
  return bar;
}

export function button(bar: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  return ui.button(bar, { label, onClick });
}

export function select(bar: HTMLElement, label: string, values: readonly string[], onChange: (v: string) => void): HTMLSelectElement {
  return ui.select(bar, { label, options: values.map((v) => ({ value: v, label: v })), onChange }).input;
}

/** A monospace box for printing results, events or JSON below the viewer. */
export function output(el: HTMLElement, height = 140): { box: HTMLPreElement; log(line: string): void; set(text: string): void } {
  const box = document.createElement('pre');
  Object.assign(box.style, {
    width: '100%',
    height: `${height}px`,
    overflow: 'auto',
    margin: '8px 0 0',
    padding: '8px',
    fontSize: '12px',
    background: 'var(--bg-surface)',
    color: 'var(--fg-2)',
    borderRadius: '6px',
    whiteSpace: 'pre-wrap',
  });
  el.append(box);
  return {
    box,
    log(line: string) {
      box.textContent = `${line}\n${box.textContent ?? ''}`.slice(0, 6000);
    },
    set(text: string) {
      box.textContent = text;
    },
  };
}

/** Runs `tick` every `ms` until the returned stop function is called. */
export function every(ms: number, tick: () => void): () => void {
  const id = window.setInterval(tick, ms);
  return () => window.clearInterval(id);
}
