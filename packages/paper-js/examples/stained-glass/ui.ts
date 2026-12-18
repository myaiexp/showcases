// Overlay controls for the full view: undo, reset and a one-line hint
import type { Stage } from '../../shared/stage.ts';

export interface Ui {
  /** Enables or disables Undo to match the history. */
  update(canUndo: boolean): void;
  /** Shows a short notice in the hint line for a moment, then the usual hint. */
  notice(text: string): void;
}

function button(text: string, label: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sg-btn';
  b.textContent = text;
  b.setAttribute('aria-label', label);
  return b;
}

export function createUi(stage: Stage, on: { undo(): void; reset(): void }): Ui {
  const bar = document.createElement('div');
  bar.className = 'sg-bar';
  const undo = button('Undo', 'Undo the last cut or colour change');
  undo.disabled = true;
  undo.addEventListener('click', () => stage.run(on.undo));
  const reset = button('Reset', 'Restore the starting window');
  reset.addEventListener('click', () => stage.run(on.reset));
  const hint = document.createElement('span');
  hint.className = 'sg-hint';
  const usual = 'Drag to cut the glass. Tap a pane to change its colour.';
  hint.textContent = usual;
  hint.setAttribute('aria-live', 'polite');
  let timer = 0;
  bar.append(undo, reset, hint);
  stage.frame.append(bar);
  stage.onDispose(() => window.clearTimeout(timer));
  return {
    notice(text) {
      hint.textContent = text;
      hint.classList.add('sg-warn');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        hint.textContent = usual;
        hint.classList.remove('sg-warn');
      }, 2600);
    },
    update(canUndo) {
      undo.disabled = !canUndo;
    },
  };
}
