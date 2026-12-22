// Element builders for the anime.js examples: a one-line createElement and a labelled value cell
export const h = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  text = '',
  parent?: HTMLElement,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  parent?.append(node);
  return node;
};

/** A label plus a value cell; returns the value element. */
export const readout = (parent: HTMLElement, label: string, initial = '0'): HTMLElement => {
  const box = h('div', 'readout', '', parent);
  h('span', 'label', label, box);
  return h('span', 'value', initial, box);
};
