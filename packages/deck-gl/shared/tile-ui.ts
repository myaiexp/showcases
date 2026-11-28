// A small text plate over the stage, for what a tiled layer reports about itself
import type { Stage } from './stage.ts';

export interface Plate {
  /** Replaces the plate's text (lines separated by newlines). */
  set(text: string): void;
}

/**
 * A monospace plate in the stage's top-left corner. Cards and full views both get one: it is
 * how a tiled example shows tile counts, the highlighted id or the metadata it loaded.
 */
export function plate(stage: Stage, text = ''): Plate {
  const el = document.createElement('pre');
  Object.assign(el.style, {
    position: 'absolute',
    left: '8px',
    top: '8px',
    margin: '0',
    padding: '4px 8px',
    background: 'rgba(8, 14, 22, 0.78)',
    color: '#dbe6f5',
    font: '11px/1.45 ui-monospace, monospace',
    borderRadius: '4px',
    pointerEvents: 'none',
    whiteSpace: 'pre',
    zIndex: '3',
  });
  el.textContent = text;
  stage.box.append(el);
  return {
    set(next) {
      el.textContent = next;
    },
  };
}
