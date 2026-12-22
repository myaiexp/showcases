// Pieces for examples about the element's attributes: stepping one, and page content for `cells`
import { select } from './controls.ts';
import type { Stage } from './stage.ts';
import type { CSSDoodle } from './types.ts';

/**
 * Steps an attribute through `values`: cards every `ms`, the full view through a select.
 * `note` turns the current value into the line under the scene.
 */
export function cycleAttr(
  stage: Stage,
  doodle: CSSDoodle,
  name: string,
  values: readonly string[],
  note: (v: string) => string = (v) => `${name}="${v}"`,
  ms = 2200,
): void {
  let i = 0;
  const show = (n: number): void => {
    i = ((n % values.length) + values.length) % values.length;
    doodle.setAttribute(name, values[i]!);
    stage.say(note(values[i]!));
  };
  show(0);
  if (stage.preview) stage.every(ms, () => show(i + 1));
  else if (stage.bar) {
    const sel = select(stage.bar, name, values.map((v, j) => [j, v] as const), show, 0);
    sel.title = `Values for the ${name} attribute`;
  }
}

/** A light panel for page elements that a doodle styles with `cells`. */
export function paper(stage: Stage, id: string, html: string, tag = 'div'): HTMLElement {
  const panel = document.createElement('div');
  Object.assign(panel.style, {
    background: '#f4f1ea',
    color: '#111',
    padding: stage.preview ? '8px' : '16px',
    borderRadius: '8px',
    width: stage.preview ? '176px' : 'min(400px, 86vw)',
    boxSizing: 'border-box',
    lineHeight: '1.5',
    overflow: 'hidden',
  });
  const body = document.createElement(tag);
  body.id = id;
  body.style.margin = '0';
  body.innerHTML = html;
  panel.append(body);
  stage.root.append(panel);
  return body;
}
